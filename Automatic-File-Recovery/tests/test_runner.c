#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <windows.h>
#include <assert.h>

#include "../include/config.h"
#include "../include/backup.h"
#include "../include/recovery.h"
#include "../include/version_manager.h"
#include "../include/logger.h"
#include "../include/checksum.h"
#include "../include/filesystem.h"
#include "../include/utils.h"

static int g_tests_passed = 0;
static int g_tests_failed = 0;

#define TEST_ASSERT(cond, msg) do { \
    if (!(cond)) { \
        printf("  [FAIL] %s (Line %d)\n", msg, __LINE__); \
        g_tests_failed++; \
        return; \
    } \
} while(0)

static void record_pass(const char *name) {
    printf("  [PASS] %s\n", name);
    g_tests_passed++;
}

static void clean_directory_recursive(const char *dir) {
    char pattern[MAX_PATH_LEN];
    path_combine(pattern, sizeof(pattern), dir, "*.*");

    WIN32_FIND_DATAA fd;
    HANDLE h = FindFirstFileA(pattern, &fd);
    if (h == INVALID_HANDLE_VALUE) return;

    do {
        if (strcmp(fd.cFileName, ".") == 0 || strcmp(fd.cFileName, "..") == 0) continue;
        char child[MAX_PATH_LEN];
        path_combine(child, sizeof(child), dir, fd.cFileName);
        if (fd.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) {
            clean_directory_recursive(child);
            RemoveDirectoryA(child);
        } else {
            DeleteFileA(child);
        }
    } while (FindNextFileA(h, &fd));
    FindClose(h);
}

static void create_test_file(const char *path, const char *content) {
    char dir[MAX_PATH_LEN];
    str_copy_safe(dir, path, sizeof(dir));
    char *s = strrchr(dir, '\\');
    if (!s) s = strrchr(dir, '/');
    if (s) {
        *s = '\0';
        make_dir_recursive(dir);
    }
    FILE *f = fopen(path, "wb");
    assert(f != NULL);
    if (content) {
        fwrite(content, 1, strlen(content), f);
    }
    fclose(f);
}

static void create_binary_test_file(const char *path, size_t size) {
    char dir[MAX_PATH_LEN];
    str_copy_safe(dir, path, sizeof(dir));
    char *s = strrchr(dir, '\\');
    if (!s) s = strrchr(dir, '/');
    if (s) {
        *s = '\0';
        make_dir_recursive(dir);
    }
    FILE *f = fopen(path, "wb");
    assert(f != NULL);
    for (size_t i = 0; i < size; i++) {
        uint8_t byte = (uint8_t)(i % 256);
        fputc(byte, f);
    }
    fclose(f);
}

static char *read_file_to_string(const char *path) {
    FILE *f = fopen(path, "rb");
    if (!f) return NULL;
    fseek(f, 0, SEEK_END);
    long sz = ftell(f);
    fseek(f, 0, SEEK_SET);
    char *buf = (char *)malloc(sz + 1);
    if (buf) {
        fread(buf, 1, sz, f);
        buf[sz] = '\0';
    }
    fclose(f);
    return buf;
}

static void test1_first_backup(const AppConfig *cfg, const char *test_src, const char *test_dst) {
    printf("\n[Running Test 1] First backup of a new file...\n");
    char file1[MAX_PATH_LEN];
    path_combine(file1, sizeof(file1), test_src, "test1.txt");
    create_test_file(file1, "Initial content for test 1.");

    BackupStats stats;
    backup_perform_full_scan(cfg, &stats);

    TEST_ASSERT(stats.files_scanned == 1, "Should have scanned 1 file");
    TEST_ASSERT(stats.new_files_backed_up == 1, "Should have backed up 1 new file");
    TEST_ASSERT(stats.modified_files_versioned == 0, "Should have 0 modified files");

    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, test_dst);
    VersionRecord rec;
    bool found = vm_get_latest_version(&idx, "test1.txt", &rec);
    TEST_ASSERT(found && rec.version_num == 1, "Metadata should show version 1");
    vm_free_index(&idx);

    record_pass("Test 1: First backup of a new file");
}

static void test2_unchanged_file(const AppConfig *cfg, const char *test_dst) {
    printf("\n[Running Test 2] Re-running backup without changes...\n");
    BackupStats stats;
    backup_perform_full_scan(cfg, &stats);

    TEST_ASSERT(stats.files_scanned == 1, "Should scan 1 file");
    TEST_ASSERT(stats.new_files_backed_up == 0, "No new files");
    TEST_ASSERT(stats.modified_files_versioned == 0, "No modified files");
    TEST_ASSERT(stats.unchanged_files_skipped == 1, "1 file must be skipped as unchanged");

    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, test_dst);
    const VersionRecord *recs[10];
    int count = vm_get_all_versions_for_file(&idx, "test1.txt", recs, 10);
    TEST_ASSERT(count == 1, "Total versions must remain exactly 1");
    vm_free_index(&idx);

    record_pass("Test 2: Unchanged file skipped without duplicate version");
}

static void test3_modified_file(const AppConfig *cfg, const char *test_src, const char *test_dst) {
    printf("\n[Running Test 3] Modifying existing file...\n");
    char file1[MAX_PATH_LEN];
    path_combine(file1, sizeof(file1), test_src, "test1.txt");
    create_test_file(file1, "Modified content for test 1 - Version 2.");

    BackupStats stats;
    backup_perform_full_scan(cfg, &stats);

    TEST_ASSERT(stats.modified_files_versioned == 1, "Should version 1 modified file");

    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, test_dst);
    const VersionRecord *recs[10];
    int count = vm_get_all_versions_for_file(&idx, "test1.txt", recs, 10);
    TEST_ASSERT(count == 2, "There must now be exactly 2 versions recorded");
    TEST_ASSERT(recs[0]->version_num == 1 && recs[1]->version_num == 2, "Versions must be 1 and 2");

    char v1_full[MAX_PATH_LEN], v2_full[MAX_PATH_LEN];
    path_combine(v1_full, sizeof(v1_full), test_dst, recs[0]->storage_rel_path);
    path_combine(v2_full, sizeof(v2_full), test_dst, recs[1]->storage_rel_path);
    TEST_ASSERT(file_exists(v1_full), "Version 1 physical backup file must exist");
    TEST_ASSERT(file_exists(v2_full), "Version 2 physical backup file must exist");
    vm_free_index(&idx);

    record_pass("Test 3: File modification creates Version 2 and preserves Version 1");
}

static void test4_restore_older_version(const char *test_dst, const char *test_recovered) {
    printf("\n[Running Test 4] Restoring older version...\n");
    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, test_dst);
    const VersionRecord *recs[10];
    vm_get_all_versions_for_file(&idx, "test1.txt", recs, 10);

    char restore_target[MAX_PATH_LEN];
    path_combine(restore_target, sizeof(restore_target), test_recovered, "test1_restored_v1.txt");

    int res = recovery_restore_file(test_dst, recs[0], restore_target, true);
    TEST_ASSERT(res == 0, "Restoration of Version 1 must succeed");
    TEST_ASSERT(file_exists(restore_target), "Restored file must exist");

    char *content = read_file_to_string(restore_target);
    TEST_ASSERT(content != NULL && strcmp(content, "Initial content for test 1.") == 0,
                "Restored content must match original Version 1 content exactly");
    free(content);
    vm_free_index(&idx);

    record_pass("Test 4: Restoring earlier version produces exact original contents");
}

static void test5_delete_source_file(const AppConfig *cfg, const char *test_src, const char *test_dst) {
    printf("\n[Running Test 5] Deleting source file detection...\n");
    char file1[MAX_PATH_LEN];
    path_combine(file1, sizeof(file1), test_src, "test1.txt");
    DeleteFileA(file1);

    BackupStats stats;
    backup_perform_full_scan(cfg, &stats);

    TEST_ASSERT(stats.missing_files_detected == 1, "Must detect 1 missing file");

    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, test_dst);
    const VersionRecord *recs[10];
    int count = vm_get_all_versions_for_file(&idx, "test1.txt", recs, 10);
    TEST_ASSERT(count == 2, "All historical versions must remain in metadata");

    char v1_full[MAX_PATH_LEN], v2_full[MAX_PATH_LEN];
    path_combine(v1_full, sizeof(v1_full), test_dst, recs[0]->storage_rel_path);
    path_combine(v2_full, sizeof(v2_full), test_dst, recs[1]->storage_rel_path);
    TEST_ASSERT(file_exists(v1_full) && file_exists(v2_full),
                "Backup files must NOT be deleted when source file disappears");
    vm_free_index(&idx);

    record_pass("Test 5: Source deletion detected and backup versions safely preserved");
}

static void test6_subfolder_distinct_names(const AppConfig *cfg, const char *test_src, const char *test_dst) {
    printf("\n[Running Test 6] Identical filenames in different subdirectories...\n");
    char sub1[MAX_PATH_LEN], sub2[MAX_PATH_LEN];
    path_combine(sub1, sizeof(sub1), test_src, "moduleA\\config.h");
    path_combine(sub2, sizeof(sub2), test_src, "moduleB\\config.h");
    create_test_file(sub1, "// Config for Module A");
    create_test_file(sub2, "// Config for Module B with different data");

    BackupStats stats;
    backup_perform_full_scan(cfg, &stats);

    TEST_ASSERT(stats.new_files_backed_up == 2, "Both subfolder files must be backed up");

    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, test_dst);
    VersionRecord recA, recB;
    bool foundA = vm_get_latest_version(&idx, "moduleA\\config.h", &recA);
    bool foundB = vm_get_latest_version(&idx, "moduleB\\config.h", &recB);
    TEST_ASSERT(foundA && foundB, "Both paths must be distinct in metadata");
    TEST_ASSERT(strcmp(recA.checksum, recB.checksum) != 0, "Checksums must be distinct");
    vm_free_index(&idx);

    record_pass("Test 6: Same filenames in different subdirectories stay distinct without collisions");
}

static void test7_invalid_source_dir(const AppConfig *cfg) {
    printf("\n[Running Test 7] Invalid source directory validation...\n");
    AppConfig bad_cfg = *cfg;
    str_copy_safe(bad_cfg.source_dir, "non_existent_folder_xyz_123", sizeof(bad_cfg.source_dir));

    char err[512];
    bool valid = config_validate(&bad_cfg, err, sizeof(err));
    TEST_ASSERT(!valid, "Non-existent source directory must be rejected by validator");

    BackupStats stats;
    int res = backup_perform_full_scan(&bad_cfg, &stats);
    TEST_ASSERT(res != 0, "Scan must safely abort without crashing");

    record_pass("Test 7: Missing or invalid source directory rejected safely");
}

static void test8_paths_with_spaces(const AppConfig *cfg, const char *test_src, const char *test_dst, const char *test_recovered) {
    printf("\n[Running Test 8] Handling paths with spaces...\n");
    char space_path[MAX_PATH_LEN];
    path_combine(space_path, sizeof(space_path), test_src, "College Folder\\Final Project Report 2026.txt");
    create_test_file(space_path, "College report containing spaces in folders and names.");

    BackupStats stats;
    backup_perform_full_scan(cfg, &stats);

    TEST_ASSERT(stats.new_files_backed_up >= 1, "File with spaces backed up");

    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, test_dst);
    VersionRecord rec;
    bool found = vm_get_latest_version(&idx, "College Folder\\Final Project Report 2026.txt", &rec);
    TEST_ASSERT(found, "File with spaces found in index");

    char restored_space[MAX_PATH_LEN];
    path_combine(restored_space, sizeof(restored_space), test_recovered, "Restored Space Report.txt");
    int rres = recovery_restore_file(test_dst, &rec, restored_space, true);
    TEST_ASSERT(rres == 0, "Recovery of file with spaces must succeed");
    TEST_ASSERT(file_exists(restored_space), "Restored file with spaces exists");
    vm_free_index(&idx);

    record_pass("Test 8: Paths with spaces successfully backed up and recovered");
}

static void test9_inaccessible_copy_error(void) {
    printf("\n[Running Test 9] Copy error handling...\n");
    int res = copy_file_safe("tests_sandbox\\no_such_file.bin", "tests_sandbox\\dummy.dst", NULL);
    TEST_ASSERT(res != 0, "Copy of non-existent file must fail with error code");
    TEST_ASSERT(!file_exists("tests_sandbox\\dummy.dst"), "Destination must not exist on failed copy");

    record_pass("Test 9: Inaccessible or failed file copies reported as errors");
}

static void test10_invalid_recovery_request(const char *test_dst) {
    printf("\n[Running Test 10] Rejecting invalid recovery requests...\n");
    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, test_dst);
    const VersionRecord *recs[10];
    int count = vm_get_all_versions_for_file(&idx, "test1.txt", recs, 10);
    TEST_ASSERT(count > 0, "Must have versions for test1.txt");

    VersionRecord fake_rec = *recs[0];
    str_copy_safe(fake_rec.storage_rel_path, "non_existent_version_path.txt", sizeof(fake_rec.storage_rel_path));

    int res = recovery_restore_file(test_dst, &fake_rec, "tests_sandbox\\recovered\\dummy.txt", true);
    TEST_ASSERT(res != 0, "Restoring non-existent backup version must fail");

    vm_free_index(&idx);
    record_pass("Test 10: Invalid version numbers and targets properly rejected");
}

static void test11_interrupted_backup_integrity(const char *test_src, const char *test_recovered) {
    printf("\n[Running Test 11] Interrupted backup integrity check...\n");
    char good_file[MAX_PATH_LEN];
    path_combine(good_file, sizeof(good_file), test_src, "integrity_test.txt");
    create_test_file(good_file, "Integrity payload");

    char dst_file[MAX_PATH_LEN];
    path_combine(dst_file, sizeof(dst_file), test_recovered, "corrupt_check.txt");

    const char *fake_checksum = "0000000000000000000000000000000000000000000000000000000000000000";
    int res = copy_file_safe(good_file, dst_file, fake_checksum);
    TEST_ASSERT(res != 0, "Copy with checksum mismatch must fail");
    TEST_ASSERT(!file_exists(dst_file), "Destination file must be discarded if checksum check fails");

    record_pass("Test 11: Checksum mismatch rejects half-copied or corrupted files");
}

static void test12_overlap_recursion_prevention(const AppConfig *cfg, const char *test_src) {
    printf("\n[Running Test 12] Directory overlap / recursion check...\n");
    AppConfig loop_cfg = *cfg;
    char nested_backup[MAX_PATH_LEN];
    path_combine(nested_backup, sizeof(nested_backup), test_src, "nested_backups");
    str_copy_safe(loop_cfg.backup_dir, nested_backup, sizeof(loop_cfg.backup_dir));

    char err[512];
    bool valid = config_validate(&loop_cfg, err, sizeof(err));
    TEST_ASSERT(!valid, "Nested backup directory inside source must be rejected");

    str_copy_safe(loop_cfg.backup_dir, test_src, sizeof(loop_cfg.backup_dir));
    valid = config_validate(&loop_cfg, err, sizeof(err));
    TEST_ASSERT(!valid, "Identical source and backup directory must be rejected");

    record_pass("Test 12: Directory overlap and recursion prevented");
}

static void test13_binary_file_preservation(const AppConfig *cfg, const char *test_src, const char *test_dst, const char *test_recovered) {
    printf("\n[Running Test 13] Binary file backup and recovery...\n");
    char bin_src[MAX_PATH_LEN];
    path_combine(bin_src, sizeof(bin_src), test_src, "binary_data.bin");
    create_binary_test_file(bin_src, 128 * 1024);

    char orig_hash[65];
    calculate_file_checksum(bin_src, orig_hash);

    BackupStats stats;
    backup_perform_full_scan(cfg, &stats);

    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, test_dst);
    VersionRecord rec;
    bool found = vm_get_latest_version(&idx, "binary_data.bin", &rec);
    TEST_ASSERT(found, "Binary file recorded in metadata");
    TEST_ASSERT(strcmp(orig_hash, rec.checksum) == 0, "Recorded SHA-256 matches original");

    char restored_bin[MAX_PATH_LEN];
    path_combine(restored_bin, sizeof(restored_bin), test_recovered, "binary_restored.bin");
    int res = recovery_restore_file(test_dst, &rec, restored_bin, true);
    TEST_ASSERT(res == 0, "Restoration of binary file must succeed");

    char restored_hash[65];
    calculate_file_checksum(restored_bin, restored_hash);
    TEST_ASSERT(strcmp(orig_hash, restored_hash) == 0, "Restored binary SHA-256 must match exactly");
    vm_free_index(&idx);

    record_pass("Test 13: Binary file preserved byte-for-byte across backup and restore");
}

static void test14_consecutive_modifications(const AppConfig *cfg, const char *test_src, const char *test_dst) {
    printf("\n[Running Test 14] Consecutive file change detection...\n");
    char iter_file[MAX_PATH_LEN];
    path_combine(iter_file, sizeof(iter_file), test_src, "iteration.txt");

    create_test_file(iter_file, "Iteration 1");
    BackupStats s1;
    backup_perform_full_scan(cfg, &s1);

    create_test_file(iter_file, "Iteration 2");
    BackupStats s2;
    backup_perform_full_scan(cfg, &s2);

    create_test_file(iter_file, "Iteration 3");
    BackupStats s3;
    backup_perform_full_scan(cfg, &s3);

    VersionIndex idx;
    vm_init_index(&idx);
    vm_load_index(&idx, test_dst);
    const VersionRecord *recs[10];
    int count = vm_get_all_versions_for_file(&idx, "iteration.txt", recs, 10);
    TEST_ASSERT(count == 3, "Must have recorded 3 versions across 3 changes");
    TEST_ASSERT(recs[0]->version_num == 1 && recs[1]->version_num == 2 && recs[2]->version_num == 3,
                "Version numbers must be sequentially 1, 2, 3");
    vm_free_index(&idx);

    record_pass("Test 14: Consecutive changes between scans recorded sequentially");
}

int main(void) {
    printf("========================================================================\n");
    printf("       AUTOMATIC FILE BACKUP SYSTEM - AUTOMATED TEST SUITE              \n");
    printf("========================================================================\n");

    const char *test_src = "tests_sandbox\\source";
    const char *test_dst = "tests_sandbox\\backups";
    const char *test_recovered = "tests_sandbox\\recovered";

    make_dir_recursive(test_src);
    make_dir_recursive(test_dst);
    make_dir_recursive(test_recovered);
    clean_directory_recursive("tests_sandbox");

    make_dir_recursive(test_src);
    make_dir_recursive(test_dst);
    make_dir_recursive(test_recovered);

    AppConfig cfg;
    str_copy_safe(cfg.source_dir, test_src, sizeof(cfg.source_dir));
    str_copy_safe(cfg.backup_dir, test_dst, sizeof(cfg.backup_dir));
    cfg.auto_interval_sec = 5;

    logger_init("tests_sandbox\\test_history.log");

    test1_first_backup(&cfg, test_src, test_dst);
    test2_unchanged_file(&cfg, test_dst);
    test3_modified_file(&cfg, test_src, test_dst);
    test4_restore_older_version(test_dst, test_recovered);
    test5_delete_source_file(&cfg, test_src, test_dst);
    test6_subfolder_distinct_names(&cfg, test_src, test_dst);
    test7_invalid_source_dir(&cfg);
    test8_paths_with_spaces(&cfg, test_src, test_dst, test_recovered);
    test9_inaccessible_copy_error();
    test10_invalid_recovery_request(test_dst);
    test11_interrupted_backup_integrity(test_src, test_recovered);
    test12_overlap_recursion_prevention(&cfg, test_src);
    test13_binary_file_preservation(&cfg, test_src, test_dst, test_recovered);
    test14_consecutive_modifications(&cfg, test_src, test_dst);

    /* Cleanup sandbox */
    clean_directory_recursive("tests_sandbox");
    RemoveDirectoryA(test_src);
    RemoveDirectoryA(test_dst);
    RemoveDirectoryA(test_recovered);
    RemoveDirectoryA("tests_sandbox");

    printf("\n========================================================================\n");
    printf(" TEST SUITE SUMMARY: %d PASSED, %d FAILED (Out of 14 Tests)\n", g_tests_passed, g_tests_failed);
    printf("========================================================================\n");

    return (g_tests_failed == 0) ? 0 : 1;
}
