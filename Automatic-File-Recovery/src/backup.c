#include "../include/backup.h"
#include "../include/filesystem.h"
#include "../include/checksum.h"
#include "../include/logger.h"
#include "../include/utils.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

void backup_stats_init(BackupStats *stats) {
    if (!stats) return;
    memset(stats, 0, sizeof(BackupStats));
}

void backup_print_summary(const BackupStats *stats) {
    if (!stats) return;

    char size_str[32];
    format_file_size(stats->bytes_copied, size_str, sizeof(size_str));

    printf("\n------------------------------------------------------------------------\n");
    printf("                       BACKUP OPERATION SUMMARY                         \n");
    printf("------------------------------------------------------------------------\n");
    printf(" Total Files Scanned        : %d\n", stats->files_scanned);
    printf(" New Files Backed Up        : %d\n", stats->new_files_backed_up);
    printf(" Modified Files Versioned   : %d\n", stats->modified_files_versioned);
    printf(" Unchanged Files Skipped    : %d\n", stats->unchanged_files_skipped);
    printf(" Missing Files Detected     : %d\n", stats->missing_files_detected);
    printf(" Failed / Inaccessible Files: %d\n", stats->failed_operations);
    printf(" Data Transferred To Backup : %s (%llu bytes)\n", size_str, (unsigned long long)stats->bytes_copied);
    printf("------------------------------------------------------------------------\n");
}

/* Internal context used during directory traversal */
typedef struct {
    const AppConfig *cfg;
    VersionIndex *idx;
    BackupStats *stats;
    char **scanned_paths;
    int scanned_count;
    int scanned_capacity;
} BackupScanContext;

static void backup_file_callback(const char *full_path, const char *rel_path, uint64_t file_size, void *user_data) {
    BackupScanContext *ctx = (BackupScanContext *)user_data;
    ctx->stats->files_scanned++;

    /* Record relative path into scanned list for missing-file detection */
    if (ctx->scanned_count >= ctx->scanned_capacity) {
        int new_cap = (ctx->scanned_capacity == 0) ? 64 : ctx->scanned_capacity * 2;
        char **new_list = (char **)realloc(ctx->scanned_paths, sizeof(char *) * new_cap);
        if (new_list) {
            ctx->scanned_paths = new_list;
            ctx->scanned_capacity = new_cap;
        }
    }
    if (ctx->scanned_count < ctx->scanned_capacity) {
        ctx->scanned_paths[ctx->scanned_count] = (char *)malloc(MAX_PATH_LEN);
        if (ctx->scanned_paths[ctx->scanned_count]) {
            path_normalize(rel_path, ctx->scanned_paths[ctx->scanned_count], MAX_PATH_LEN);
            ctx->scanned_count++;
        }
    }

    /* Compute current content SHA-256 */
    char current_sha256[65];
    if (calculate_file_checksum(full_path, current_sha256) != 0) {
        printf(" [ERROR] Cannot read file '%s'. Permission denied or file locked.\n", rel_path);
        logger_log(LOG_LEVEL_ERROR, LOG_OP_ERROR, rel_path, "Cannot calculate SHA-256. Access denied or read error.");
        ctx->stats->failed_operations++;
        return;
    }

    VersionRecord latest_rec;
    bool exists_in_index = vm_get_latest_version(ctx->idx, rel_path, &latest_rec);

    if (!exists_in_index) {
        /* NEW FILE -> Version 1 */
        int version_num = 1;
        char dst_full_path[MAX_PATH_LEN];
        char storage_rel[MAX_PATH_LEN];
        vm_generate_version_path(ctx->cfg->backup_dir, rel_path, version_num, dst_full_path, storage_rel, sizeof(dst_full_path));

        if (copy_file_safe(full_path, dst_full_path, current_sha256) == 0) {
            char time_str[MAX_TIME_STR];
            get_current_timestamp(time_str, sizeof(time_str));

            vm_add_version(ctx->idx, rel_path, version_num, time_str, file_size, current_sha256, "ACTIVE", storage_rel);
            ctx->stats->new_files_backed_up++;
            ctx->stats->bytes_copied += file_size;

            printf(" [NEW]       %-35s -> Version %06d\n", rel_path, version_num);
            logger_log(LOG_LEVEL_SUCCESS, LOG_OP_NEW_FILE, rel_path,
                       "Created version %d [Size: %llu bytes, SHA: %.12s...]",
                       version_num, (unsigned long long)file_size, current_sha256);
        } else {
            printf(" [FAILED]    Failed to copy new file '%s'.\n", rel_path);
            logger_log(LOG_LEVEL_ERROR, LOG_OP_ERROR, rel_path, "Safe copy failed to '%s'", dst_full_path);
            ctx->stats->failed_operations++;
        }
    } else {
        /* Check if content has changed comparing SHA-256 */
        if (compare_checksums(latest_rec.checksum, current_sha256)) {
            /* UNCHANGED */
            ctx->stats->unchanged_files_skipped++;
            /* If it was previously flagged as MISSING, restore to ACTIVE */
            if (_stricmp(latest_rec.status, "MISSING") == 0) {
                vm_update_status(ctx->idx, rel_path, "ACTIVE");
                logger_log(LOG_LEVEL_INFO, LOG_OP_BACKUP_START, rel_path, "Previously missing file has reappeared in source");
            }
            logger_log(LOG_LEVEL_SKIPPED, LOG_OP_UNCHANGED, rel_path,
                       "File unchanged (matches version %d, SHA: %.12s...)",
                       latest_rec.version_num, current_sha256);
        } else {
            /* MODIFIED FILE -> Version N+1 */
            int next_ver = latest_rec.version_num + 1;
            char dst_full_path[MAX_PATH_LEN];
            char storage_rel[MAX_PATH_LEN];
            vm_generate_version_path(ctx->cfg->backup_dir, rel_path, next_ver, dst_full_path, storage_rel, sizeof(dst_full_path));

            if (copy_file_safe(full_path, dst_full_path, current_sha256) == 0) {
                char time_str[MAX_TIME_STR];
                get_current_timestamp(time_str, sizeof(time_str));

                vm_add_version(ctx->idx, rel_path, next_ver, time_str, file_size, current_sha256, "ACTIVE", storage_rel);
                ctx->stats->modified_files_versioned++;
                ctx->stats->bytes_copied += file_size;

                printf(" [MODIFIED]  %-35s -> Version %06d\n", rel_path, next_ver);
                logger_log(LOG_LEVEL_SUCCESS, LOG_OP_MODIFIED, rel_path,
                           "Created version %d [Size: %llu bytes, SHA: %.12s...]",
                           next_ver, (unsigned long long)file_size, current_sha256);
            } else {
                printf(" [FAILED]    Failed to copy modified file '%s'.\n", rel_path);
                logger_log(LOG_LEVEL_ERROR, LOG_OP_ERROR, rel_path, "Safe copy failed to '%s'", dst_full_path);
                ctx->stats->failed_operations++;
            }
        }
    }
}

int backup_perform_full_scan(const AppConfig *cfg, BackupStats *stats) {
    if (!cfg || !stats) return -1;

    char err_buf[512];
    if (!config_validate(cfg, err_buf, sizeof(err_buf))) {
        printf("\n[ERROR] Configuration check failed: %s\n", err_buf);
        logger_log(LOG_LEVEL_ERROR, LOG_OP_ERROR, NULL, "Configuration invalid: %s", err_buf);
        return -1;
    }

    backup_stats_init(stats);
    logger_log(LOG_LEVEL_INFO, LOG_OP_BACKUP_START, NULL, "Starting backup scan for source '%s'", cfg->source_dir);
    printf("\nStarting backup scan on source: '%s'...\n", cfg->source_dir);

    /* Initialize version index and load existing records */
    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, cfg->backup_dir);

    BackupScanContext ctx;
    ctx.cfg = cfg;
    ctx.idx = &idx;
    ctx.stats = stats;
    ctx.scanned_paths = NULL;
    ctx.scanned_count = 0;
    ctx.scanned_capacity = 0;

    /* Traverse source directory */
    int traverse_res = traverse_directory_recursive(cfg->source_dir, "", backup_file_callback, &ctx);
    if (traverse_res < 0) {
        printf("\n[ERROR] Directory traversal failed. Could not open '%s'.\n", cfg->source_dir);
        logger_log(LOG_LEVEL_ERROR, LOG_OP_ERROR, cfg->source_dir, "Directory traversal failed");
        stats->failed_operations++;
        vm_free_index(&idx);
        return -1;
    }

    /* Missing file detection (Module F) */
    char **tracked_paths = NULL;
    int tracked_count = 0;
    if (vm_get_unique_files(&idx, &tracked_paths, &tracked_count) == 0 && tracked_paths) {
        for (int i = 0; i < tracked_count; i++) {
            const char *tracked = tracked_paths[i];
            bool found_in_scan = false;
            for (int j = 0; j < ctx.scanned_count; j++) {
                if (_stricmp(tracked, ctx.scanned_paths[j]) == 0) {
                    found_in_scan = true;
                    break;
                }
            }

            if (!found_in_scan) {
                VersionRecord latest;
                if (vm_get_latest_version(&idx, tracked, &latest)) {
                    if (_stricmp(latest.status, "MISSING") != 0) {
                        /* First time discovering this file is missing */
                        vm_update_status(&idx, tracked, "MISSING");
                        stats->missing_files_detected++;
                        printf(" [MISSING]   %-35s (Preserved %d backup versions)\n", tracked, latest.version_num);
                        logger_log(LOG_LEVEL_WARNING, LOG_OP_MISSING, tracked,
                                   "Source file deleted or missing from source. Preserved %d versions.",
                                   latest.version_num);
                    }
                }
            }
        }
        vm_free_path_list(tracked_paths, tracked_count);
    }

    /* Clean up scanned paths array */
    for (int i = 0; i < ctx.scanned_count; i++) {
        if (ctx.scanned_paths[i]) free(ctx.scanned_paths[i]);
    }
    if (ctx.scanned_paths) free(ctx.scanned_paths);

    /* Persist updated metadata index */
    if (vm_save_index(&idx, cfg->backup_dir) != 0) {
        printf("\n[ERROR] Failed to save metadata index to '%s'.\n", cfg->backup_dir);
        logger_log(LOG_LEVEL_ERROR, LOG_OP_ERROR, NULL, "Failed to persist metadata index");
        stats->failed_operations++;
    }

    vm_free_index(&idx);
    logger_log(LOG_LEVEL_INFO, LOG_OP_BACKUP_END, NULL,
               "Backup scan completed. Scanned: %d, New: %d, Modified: %d, Skipped: %d, Missing: %d, Errors: %d",
               stats->files_scanned, stats->new_files_backed_up,
               stats->modified_files_versioned, stats->unchanged_files_skipped,
               stats->missing_files_detected, stats->failed_operations);

    backup_print_summary(stats);
    return 0;
}

void backup_run_periodic_mode(const AppConfig *cfg) {
    if (!cfg) return;

    char err_buf[512];
    if (!config_validate(cfg, err_buf, sizeof(err_buf))) {
        printf("\n[CONFIGURATION ERROR] Cannot start periodic backup: %s\n", err_buf);
        return;
    }

    printf("\n========================================================================\n");
    printf("                  AUTOMATIC PERIODIC BACKUP SERVICE                      \n");
    printf("========================================================================\n");
    printf(" Source Directory      : %s\n", cfg->source_dir);
    printf(" Backup Destination    : %s\n", cfg->backup_dir);
    printf(" Scan Interval         : Every %d seconds\n", cfg->auto_interval_sec);
    printf(" Control               : Press [Q] or [Enter] at any time to safely stop.\n");
    printf(" Notice                : Runs inside terminal; does not survive terminal close.\n");
    printf("========================================================================\n");
    printf("Starting initial backup cycle now...\n");

    int cycle = 1;
    bool keep_running = true;

    while (keep_running) {
        char time_str[MAX_TIME_STR];
        get_current_timestamp(time_str, sizeof(time_str));
        printf("\n[Cycle #%d - %s] Executing scan...\n", cycle, time_str);

        BackupStats stats;
        backup_perform_full_scan(cfg, &stats);

        printf("\nCycle #%d complete. Waiting %d seconds until next scan...\n", cycle, cfg->auto_interval_sec);
        printf("(Press 'Q' or [Enter] to stop automatic backup)\n");

        /* Sleep in small slices (100ms) to respond instantly to user keypress */
        int slices = (cfg->auto_interval_sec * 1000) / 100;
        for (int i = 0; i < slices; i++) {
            if (check_keyboard_hit()) {
                int ch = get_keypress();
                if (ch == 'q' || ch == 'Q' || ch == '\r' || ch == '\n' || ch == 27) {
                    printf("\nStop key detected. Gracefully shutting down periodic service...\n");
                    keep_running = false;
                    break;
                }
            }
            sleep_ms(100);

            /* Print progress heartbeat dot every 5 seconds */
            if ((i + 1) % 50 == 0 && keep_running) {
                int remaining = (slices - i) / 10;
                printf(" Next scan in %d seconds... (Press 'Q' to stop)\n", remaining);
                fflush(stdout);
            }
        }

        cycle++;
    }

    printf("\n[STOPPED] Automatic periodic backup service has terminated safely.\n");
    logger_log(LOG_LEVEL_INFO, LOG_OP_BACKUP_END, NULL, "Periodic backup service stopped gracefully by user");
}

void backup_display_global_statistics(const AppConfig *cfg) {
    if (!cfg) return;

    printf("\n========================================================================\n");
    printf("                    OVERALL REPOSITORY STATISTICS                       \n");
    printf("========================================================================\n");

    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, cfg->backup_dir);

    char **unique_files = NULL;
    int unique_count = 0;
    vm_get_unique_files(&idx, &unique_files, &unique_count);

    int active_files = 0;
    int missing_files = 0;

    for (int i = 0; i < unique_count; i++) {
        VersionRecord latest;
        if (vm_get_latest_version(&idx, unique_files[i], &latest)) {
            if (_stricmp(latest.status, "MISSING") == 0) {
                missing_files++;
            } else {
                active_files++;
            }
        }
    }

    uint64_t total_storage = vm_calculate_total_storage_size(&idx);
    char storage_formatted[32];
    format_file_size(total_storage, storage_formatted, sizeof(storage_formatted));

    printf(" Source Directory           : %s\n", cfg->source_dir);
    printf(" Backup Destination         : %s\n", cfg->backup_dir);
    printf(" Total Distinct Files Tracked: %d\n", unique_count);
    printf("   * Active in Source       : %d\n", active_files);
    printf("   * Deleted / Missing      : %d (Versions preserved)\n", missing_files);
    printf(" Total Backup Versions Stored: %d\n", idx.count);
    printf(" Total Backup Storage Used  : %s (%llu bytes)\n", storage_formatted, (unsigned long long)total_storage);
    printf(" Metadata Index File        : %s\\%s\n", cfg->backup_dir, METADATA_FILENAME);
    printf(" Activity Log File          : %s\n", logger_get_filepath());
    printf("========================================================================\n");

    if (unique_count > 0) {
        printf("\nSummary of Tracked Files:\n");
        printf(" %-40s | %-8s | %-10s | %-10s\n", "Relative File Path", "Versions", "Status", "Latest Size");
        printf("-----------------------------------------+----------+------------+------------\n");
        for (int i = 0; i < unique_count; i++) {
            VersionRecord latest;
            const VersionRecord *all_recs[64];
            int ver_count = vm_get_all_versions_for_file(&idx, unique_files[i], all_recs, 64);
            vm_get_latest_version(&idx, unique_files[i], &latest);

            char sz[32];
            format_file_size(latest.file_size, sz, sizeof(sz));
            printf(" %-40s | %-8d | %-10s | %-10s\n",
                   unique_files[i], ver_count, latest.status, sz);
        }
        printf("------------------------------------------------------------------------\n");
    }

    vm_free_path_list(unique_files, unique_count);
    vm_free_index(&idx);
}
