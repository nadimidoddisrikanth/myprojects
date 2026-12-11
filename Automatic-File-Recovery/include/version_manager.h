#ifndef VERSION_MANAGER_H
#define VERSION_MANAGER_H

#include <stddef.h>
#include <stdint.h>
#include <stdbool.h>

#define MAX_RECORDS 10000
#define METADATA_FILENAME "metadata.csv"

typedef struct {
    char rel_path[512];           /* Relative path in source folder (e.g., "CollegeProject\report.txt") */
    int version_num;              /* 1, 2, 3... */
    char timestamp[32];           /* Formatted timestamp string "YYYY-MM-DD HH:MM:SS" */
    uint64_t file_size;           /* File size in bytes */
    char checksum[65];            /* SHA-256 hexadecimal hash string */
    char status[16];              /* "ACTIVE" or "MISSING" */
    char storage_rel_path[512];   /* Path relative to backup_dir (e.g. "versions\CollegeProject\report.txt\version_000001.txt") */
} VersionRecord;

typedef struct {
    VersionRecord *records;
    int count;
    int capacity;
} VersionIndex;

/**
 * @brief Initializes an empty in-memory version index.
 * @param idx Pointer to VersionIndex.
 */
void vm_init_index(VersionIndex *idx);

/**
 * @brief Frees memory allocated by the version index.
 * @param idx Pointer to VersionIndex.
 */
void vm_free_index(VersionIndex *idx);

/**
 * @brief Loads the metadata index from disk (backup_dir/metadata.csv).
 * If metadata file does not exist, starts with empty index.
 * @param idx Pointer to VersionIndex.
 * @param backup_dir Root backup directory.
 * @return 0 on success, -1 on failure.
 */
int vm_load_index(VersionIndex *idx, const char *backup_dir);

/**
 * @brief Persists the version index to disk safely using a temporary file.
 * @param idx Pointer to VersionIndex.
 * @param backup_dir Root backup directory.
 * @return 0 on success, -1 on failure.
 */
int vm_save_index(const VersionIndex *idx, const char *backup_dir);

/**
 * @brief Finds the most recent version record for a given relative path.
 * @param idx Pointer to VersionIndex.
 * @param rel_path Relative file path.
 * @param out_record Buffer to receive the latest record.
 * @return true if a version was found, false otherwise.
 */
bool vm_get_latest_version(const VersionIndex *idx, const char *rel_path, VersionRecord *out_record);

/**
 * @brief Retrieves all versions stored for a specific file.
 * @param idx Pointer to VersionIndex.
 * @param rel_path Relative file path.
 * @param out_records Array buffer of pointers to VersionRecord.
 * @param max_records Maximum pointers out_records can hold.
 * @return Total number of matching records found.
 */
int vm_get_all_versions_for_file(const VersionIndex *idx, const char *rel_path, const VersionRecord **out_records, int max_records);

/**
 * @brief Retrieves a list of all distinct relative file paths currently tracked in the index.
 * @param idx Pointer to VersionIndex.
 * @param out_paths Array of string pointers (must be freed with vm_free_path_list).
 * @param out_count Pointer to receive count of unique paths.
 * @return 0 on success, -1 on failure.
 */
int vm_get_unique_files(const VersionIndex *idx, char ***out_paths, int *out_count);

/**
 * @brief Frees the list of string paths returned by vm_get_unique_files.
 * @param paths Array of pointers.
 * @param count Number of paths.
 */
void vm_free_path_list(char **paths, int count);

/**
 * @brief Adds a new version record to the index.
 * @param idx Pointer to VersionIndex.
 * @param rel_path Relative path of the file.
 * @param version_num Version number (1, 2, ...).
 * @param timestamp Timestamp string.
 * @param file_size Size in bytes.
 * @param checksum SHA-256 hash string.
 * @param status Status string ("ACTIVE", "MISSING").
 * @param storage_rel_path Storage path relative to backup root.
 * @return 0 on success, -1 on failure.
 */
int vm_add_version(VersionIndex *idx, const char *rel_path, int version_num,
                   const char *timestamp, uint64_t file_size,
                   const char *checksum, const char *status,
                   const char *storage_rel_path);

/**
 * @brief Generates the deterministic version storage path for a file.
 * Preserves the original file extension so backup versions are readable.
 * Example: for "docs/notes.txt" and version 2 -> "versions\docs\notes.txt\version_000002.txt"
 * @param backup_dir Root backup directory.
 * @param rel_path Original relative path.
 * @param version_num Version number.
 * @param out_full_path Output buffer for the full absolute or relative path on disk.
 * @param out_storage_rel Output buffer for the metadata relative path.
 * @param max_len Capacity of output buffers.
 */
void vm_generate_version_path(const char *backup_dir, const char *rel_path, int version_num,
                              char *out_full_path, char *out_storage_rel, size_t max_len);

/**
 * @brief Updates the status ("ACTIVE" or "MISSING") for all versions of a relative path.
 * @param idx Pointer to VersionIndex.
 * @param rel_path Relative path to update.
 * @param status New status string.
 */
void vm_update_status(VersionIndex *idx, const char *rel_path, const char *status);

/**
 * @brief Calculates the total byte size consumed by all versions in the index.
 * @param idx Pointer to VersionIndex.
 * @return Total bytes.
 */
uint64_t vm_calculate_total_storage_size(const VersionIndex *idx);

/**
 * @brief Rebuilds or repairs the metadata index by traversing the versions directory.
 * Useful if metadata.csv was accidentally corrupted or deleted.
 * @param idx Pointer to VersionIndex.
 * @param backup_dir Root backup directory.
 * @return Number of versions recovered, or -1 on error.
 */
int vm_rebuild_index_from_disk(VersionIndex *idx, const char *backup_dir);

#endif /* VERSION_MANAGER_H */
