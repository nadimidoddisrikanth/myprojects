#ifndef FILESYSTEM_H
#define FILESYSTEM_H

#include <stddef.h>
#include <stdint.h>
#include <stdbool.h>

/**
 * @brief Checks if a directory exists at the given path.
 * @param path Directory path.
 * @return true if exists and is a directory.
 */
bool dir_exists(const char *path);

/**
 * @brief Checks if a regular file exists at the given path.
 * @param path File path.
 * @return true if exists and is not a directory.
 */
bool file_exists(const char *path);

/**
 * @brief Creates a single directory.
 * @param path Directory path.
 * @return 0 on success or if already exists, -1 on failure.
 */
int make_dir(const char *path);

/**
 * @brief Creates a directory and any missing parent directories recursively.
 * @param path Directory path.
 * @return 0 on success, -1 on failure.
 */
int make_dir_recursive(const char *path);

/**
 * @brief Retrieves the file size in bytes reliably.
 * @param path Path to the file.
 * @param out_size Pointer to store the file size.
 * @return 0 on success, -1 on failure.
 */
int get_file_size_safe(const char *path, uint64_t *out_size);

/**
 * @brief Joins two path components using standard Windows backslash '\\'.
 * @param out Output buffer.
 * @param max_len Maximum output buffer size.
 * @param part1 First path component.
 * @param part2 Second path component.
 */
void path_combine(char *out, size_t max_len, const char *part1, const char *part2);

/**
 * @brief Normalizes a file path: converts forward slashes to backslashes,
 * removes redundant separators and trailing slashes.
 * @param in_path Input path.
 * @param out_path Output buffer.
 * @param max_len Capacity of output buffer.
 */
void path_normalize(const char *in_path, char *out_path, size_t max_len);

/**
 * @brief Resolves a relative or absolute path into a canonical Windows absolute path.
 * @param path Input path.
 * @param out_abs Output buffer.
 * @param max_len Capacity of output buffer.
 * @return 0 on success, -1 on failure.
 */
int get_absolute_path(const char *path, char *out_abs, size_t max_len);

/**
 * @brief Checks if child_path is located inside parent_path (or is identical).
 * Useful to prevent infinite recursive backups where backup dir is inside source.
 * @param parent_path Parent directory path.
 * @param child_path Child directory path.
 * @return true if child is equal to or inside parent.
 */
bool is_subpath(const char *parent_path, const char *child_path);

/**
 * @brief Copies a file safely in binary mode using a temporary file.
 * If expected_checksum is non-NULL, verifies that the copied content matches the checksum.
 * If verified, atomically renames the temporary file to dst_path.
 * If verification or copy fails, deletes the temporary file.
 * @param src_path Source file path.
 * @param dst_path Destination file path.
 * @param expected_checksum Optional 64-hex SHA-256 checksum to verify (can be NULL).
 * @return 0 on success, -1 on failure.
 */
int copy_file_safe(const char *src_path, const char *dst_path, const char *expected_checksum);

/**
 * Callback function type for directory traversal.
 * @param full_path Full path to the file.
 * @param rel_path Relative path from the traversal root.
 * @param file_size Size of the file in bytes.
 * @param user_data User-provided context pointer.
 */
typedef void (*file_walk_callback)(const char *full_path, const char *rel_path, uint64_t file_size, void *user_data);

/**
 * @brief Traverses a directory tree recursively on Windows using FindFirstFileA / FindNextFileA.
 * Calls the callback for each regular file discovered.
 * Skips '.' and '..' pseudo-directories.
 * @param root_dir Absolute or relative root folder to start scanning.
 * @param current_rel_prefix Current relative prefix (pass empty string "" at root).
 * @param callback Callback function invoked for every regular file.
 * @param user_data Custom pointer passed through to callback.
 * @return Total number of regular files found, or -1 on directory access error.
 */
int traverse_directory_recursive(const char *root_dir, const char *current_rel_prefix, file_walk_callback callback, void *user_data);

#endif /* FILESYSTEM_H */
