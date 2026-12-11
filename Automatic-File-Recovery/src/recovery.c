#include "../include/recovery.h"
#include "../include/filesystem.h"
#include "../include/checksum.h"
#include "../include/logger.h"
#include "../include/utils.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <windows.h>

int recovery_restore_file(const char *backup_dir, const VersionRecord *rec, const char *dest_full_path, bool allow_overwrite) {
    if (!backup_dir || !rec || !dest_full_path) return -1;

    char src_full_path[MAX_PATH_LEN];
    path_combine(src_full_path, sizeof(src_full_path), backup_dir, rec->storage_rel_path);

    if (!file_exists(src_full_path)) {
        printf("\n[ERROR] Physical backup file not found at '%s'. Repository may be damaged.\n", src_full_path);
        logger_log(LOG_LEVEL_ERROR, LOG_OP_RESTORE, rec->rel_path,
                   "Backup version file missing at '%s'", src_full_path);
        return -1;
    }

    /* Check if target already exists */
    if (file_exists(dest_full_path) && !allow_overwrite) {
        printf("\n[ABORTED] Destination file '%s' already exists and overwrite was denied.\n", dest_full_path);
        return -1;
    }

    /* Ensure target directory exists */
    char dest_dir[MAX_PATH_LEN];
    str_copy_safe(dest_dir, dest_full_path, sizeof(dest_dir));
    char *last_slash = strrchr(dest_dir, '\\');
    if (!last_slash) last_slash = strrchr(dest_dir, '/');
    if (last_slash) {
        *last_slash = '\0';
        if (make_dir_recursive(dest_dir) != 0) {
            printf("\n[ERROR] Failed to create destination directory '%s'.\n", dest_dir);
            return -1;
        }
    }

    /* Safe restore: copy to temporary file first */
    char temp_dest[MAX_PATH_LEN + 16];
    snprintf(temp_dest, sizeof(temp_dest), "%s.restore_tmp", dest_full_path);

    if (copy_file_safe(src_full_path, temp_dest, rec->checksum) != 0) {
        printf("\n[ERROR] Failed to write restore temporary file '%s'.\n", temp_dest);
        logger_log(LOG_LEVEL_ERROR, LOG_OP_RESTORE, rec->rel_path, "Failed to copy data during restore");
        DeleteFileA(temp_dest);
        return -1;
    }

    /* Verify checksum of the restored file */
    char verify_hash[65];
    if (calculate_file_checksum(temp_dest, verify_hash) != 0 ||
        !compare_checksums(verify_hash, rec->checksum)) {
        printf("\n[INTEGRITY ERROR] Restored file checksum does not match recorded metadata checksum!\n");
        printf(" Expected: %s\n", rec->checksum);
        printf(" Actual  : %s\n", verify_hash);
        logger_log(LOG_LEVEL_ERROR, LOG_OP_RESTORE, rec->rel_path,
                   "Checksum mismatch during restoration (Expected: %.16s..., Actual: %.16s...)",
                   rec->checksum, verify_hash);
        DeleteFileA(temp_dest);
        return -1;
    }

    /* Commit the restore by renaming */
    if (MoveFileExA(temp_dest, dest_full_path, MOVEFILE_REPLACE_EXISTING | MOVEFILE_COPY_ALLOWED) == 0) {
        DeleteFileA(dest_full_path);
        if (rename(temp_dest, dest_full_path) != 0) {
            printf("\n[ERROR] Failed to finalize destination file '%s'.\n", dest_full_path);
            DeleteFileA(temp_dest);
            return -1;
        }
    }

    logger_log(LOG_LEVEL_SUCCESS, LOG_OP_RESTORE, rec->rel_path,
               "Restored version %d to '%s' (SHA-256 verified)", rec->version_num, dest_full_path);
    return 0;
}

void recovery_list_file_versions_interactive(const AppConfig *cfg) {
    if (!cfg) return;

    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, cfg->backup_dir);

    char **unique_files = NULL;
    int count = 0;
    vm_get_unique_files(&idx, &unique_files, &count);

    if (count == 0) {
        printf("\nNo backed-up files found in repository '%s'.\n", cfg->backup_dir);
        vm_free_index(&idx);
        return;
    }

    printf("\n========================================================================\n");
    printf("                       TRACKED FILES IN REPOSITORY                      \n");
    printf("========================================================================\n");
    for (int i = 0; i < count; i++) {
        printf(" [%2d] %s\n", i + 1, unique_files[i]);
    }
    printf("========================================================================\n");
    printf("Enter file number (1-%d) or type relative path: ", count);
    fflush(stdout);

    char input[MAX_PATH_LEN];
    if (read_line_bounded(input, sizeof(input)) <= 0) {
        vm_free_path_list(unique_files, count);
        vm_free_index(&idx);
        return;
    }

    char target_path[MAX_PATH_LEN];
    int sel = atoi(input);
    if (sel >= 1 && sel <= count) {
        str_copy_safe(target_path, unique_files[sel - 1], sizeof(target_path));
    } else {
        path_normalize(str_trim(input), target_path, sizeof(target_path));
    }

    const VersionRecord *versions[128];
    int vcount = vm_get_all_versions_for_file(&idx, target_path, versions, 128);

    if (vcount == 0) {
        printf("\nNo backup versions found for '%s'.\n", target_path);
    } else {
        printf("\n========================================================================\n");
        printf(" Versions for: %s\n", target_path);
        printf("========================================================================\n");
        printf(" Ver # | Timestamp           | Size        | SHA-256 Hash\n");
        printf("-------+---------------------+-------------+--------------------------------\n");
        for (int i = 0; i < vcount; i++) {
            char sz[32];
            format_file_size(versions[i]->file_size, sz, sizeof(sz));
            printf(" %-5d | %-19s | %-11s | %s\n",
                   versions[i]->version_num, versions[i]->timestamp, sz, versions[i]->checksum);
        }
        printf("========================================================================\n");
    }

    vm_free_path_list(unique_files, count);
    vm_free_index(&idx);
}

void recovery_interactive_wizard(const AppConfig *cfg) {
    if (!cfg) return;

    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, cfg->backup_dir);

    char **unique_files = NULL;
    int count = 0;
    vm_get_unique_files(&idx, &unique_files, &count);

    if (count == 0) {
        printf("\n[NOTICE] No backed-up files available to restore in '%s'.\n", cfg->backup_dir);
        vm_free_index(&idx);
        return;
    }

    printf("\n========================================================================\n");
    printf("                         FILE RECOVERY WIZARD                            \n");
    printf("========================================================================\n");
    printf("Select a file to restore from the available backups:\n\n");
    for (int i = 0; i < count; i++) {
        VersionRecord latest;
        vm_get_latest_version(&idx, unique_files[i], &latest);
        printf(" [%2d] %-40s (Status: %s, Latest Ver: %d)\n",
               i + 1, unique_files[i], latest.status, latest.version_num);
    }
    printf("========================================================================\n");
    printf("Enter number (1-%d) or file path (or 'c' to cancel): ", count);
    fflush(stdout);

    char input[MAX_PATH_LEN];
    if (read_line_bounded(input, sizeof(input)) <= 0) {
        vm_free_path_list(unique_files, count);
        vm_free_index(&idx);
        return;
    }

    char *trimmed_in = str_trim(input);
    if (_stricmp(trimmed_in, "c") == 0 || strlen(trimmed_in) == 0) {
        printf("Recovery canceled.\n");
        vm_free_path_list(unique_files, count);
        vm_free_index(&idx);
        return;
    }

    char selected_rel_path[MAX_PATH_LEN];
    int sel_num = atoi(trimmed_in);
    if (sel_num >= 1 && sel_num <= count) {
        str_copy_safe(selected_rel_path, unique_files[sel_num - 1], sizeof(selected_rel_path));
    } else {
        path_normalize(trimmed_in, selected_rel_path, sizeof(selected_rel_path));
    }

    const VersionRecord *versions[128];
    int vcount = vm_get_all_versions_for_file(&idx, selected_rel_path, versions, 128);

    if (vcount == 0) {
        printf("\n[ERROR] No recorded versions found for '%s'.\n", selected_rel_path);
        vm_free_path_list(unique_files, count);
        vm_free_index(&idx);
        return;
    }

    printf("\nAvailable Versions for '%s':\n", selected_rel_path);
    printf(" Ver # | Timestamp           | Size        | SHA-256 (first 16 chars)\n");
    printf("-------+---------------------+-------------+---------------------------\n");
    for (int i = 0; i < vcount; i++) {
        char sz[32];
        format_file_size(versions[i]->file_size, sz, sizeof(sz));
        printf("   %-3d | %-19s | %-11s | %.16s...\n",
               versions[i]->version_num, versions[i]->timestamp, sz, versions[i]->checksum);
    }
    printf("------------------------------------------------------------------------\n");
    printf("Enter version number to restore (e.g. %d): ", versions[vcount - 1]->version_num);
    fflush(stdout);

    if (read_line_bounded(input, sizeof(input)) <= 0) {
        vm_free_path_list(unique_files, count);
        vm_free_index(&idx);
        return;
    }

    int chosen_ver = atoi(input);
    const VersionRecord *chosen_rec = NULL;
    for (int i = 0; i < vcount; i++) {
        if (versions[i]->version_num == chosen_ver) {
            chosen_rec = versions[i];
            break;
        }
    }

    if (!chosen_rec) {
        printf("\n[ERROR] Invalid version number %d. Recovery aborted.\n", chosen_ver);
        vm_free_path_list(unique_files, count);
        vm_free_index(&idx);
        return;
    }

    printf("\nChoose restoration destination:\n");
    printf(" [1] Original source path (%s\\%s)\n", cfg->source_dir, selected_rel_path);
    printf(" [2] Custom directory or file path\n");
    printf("Choice (1-2): ");
    fflush(stdout);

    char dest_path[MAX_PATH_LEN];
    if (read_line_bounded(input, sizeof(input)) <= 0) {
        vm_free_path_list(unique_files, count);
        vm_free_index(&idx);
        return;
    }

    int dest_choice = atoi(input);
    if (dest_choice == 1) {
        path_combine(dest_path, sizeof(dest_path), cfg->source_dir, selected_rel_path);
    } else if (dest_choice == 2) {
        printf("\nEnter destination directory or full file path: ");
        fflush(stdout);
        if (read_line_bounded(input, sizeof(input)) <= 0) {
            vm_free_path_list(unique_files, count);
            vm_free_index(&idx);
            return;
        }
        char user_dest[MAX_PATH_LEN];
        path_normalize(str_trim(input), user_dest, sizeof(user_dest));

        /* If user specified an existing directory or ends with slash, append filename */
        if (dir_exists(user_dest) || user_dest[strlen(user_dest) - 1] == '\\') {
            const char *base_name = strrchr(selected_rel_path, '\\');
            if (base_name) base_name++;
            else base_name = selected_rel_path;
            path_combine(dest_path, sizeof(dest_path), user_dest, base_name);
        } else {
            str_copy_safe(dest_path, user_dest, sizeof(dest_path));
        }
    } else {
        printf("Invalid choice. Recovery aborted.\n");
        vm_free_path_list(unique_files, count);
        vm_free_index(&idx);
        return;
    }

    /* Path traversal check: ensure dest_path does not point inside backup directory */
    char abs_dest[MAX_PATH_LEN];
    if (get_absolute_path(dest_path, abs_dest, sizeof(abs_dest)) == 0) {
        if (is_subpath(cfg->backup_dir, abs_dest)) {
            printf("\n[ERROR] Unsafe destination: Cannot restore file inside the backup folder itself!\n");
            vm_free_path_list(unique_files, count);
            vm_free_index(&idx);
            return;
        }
    }

    /* Check if target file already exists -> explicit user confirmation */
    bool allow_overwrite = false;
    if (file_exists(dest_path)) {
        printf("\n[WARNING] Destination file already exists:\n  -> %s\n", dest_path);
        printf("Do you want to overwrite it with Version %d? (y/n): ", chosen_ver);
        fflush(stdout);
        char confirm[16];
        read_line_bounded(confirm, sizeof(confirm));
        if (tolower((unsigned char)confirm[0]) != 'y') {
            printf("Restoration canceled by user.\n");
            vm_free_path_list(unique_files, count);
            vm_free_index(&idx);
            return;
        }
        allow_overwrite = true;
    }

    printf("\nRestoring Version %d of '%s' to '%s'...\n", chosen_ver, selected_rel_path, dest_path);

    if (recovery_restore_file(cfg->backup_dir, chosen_rec, dest_path, allow_overwrite) == 0) {
        printf("\n========================================================================\n");
        printf("                    RESTORE COMPLETED SUCCESSFULLY!                     \n");
        printf("========================================================================\n");
        printf(" Restored File     : %s\n", dest_path);
        printf(" Version Restored  : Version %06d\n", chosen_rec->version_num);
        printf(" Original Date     : %s\n", chosen_rec->timestamp);
        printf(" SHA-256 Checksum  : %s [VERIFIED]\n", chosen_rec->checksum);
        printf("========================================================================\n");
    } else {
        printf("\n[ERROR] File restoration failed. See %s for details.\n", logger_get_filepath());
    }

    vm_free_path_list(unique_files, count);
    vm_free_index(&idx);
}
