#include "../include/filesystem.h"
#include "../include/checksum.h"
#include "../include/utils.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <windows.h>

bool dir_exists(const char *path) {
    if (!path || strlen(path) == 0) return false;
    DWORD dwAttrib = GetFileAttributesA(path);
    return (dwAttrib != INVALID_FILE_ATTRIBUTES && (dwAttrib & FILE_ATTRIBUTE_DIRECTORY));
}

bool file_exists(const char *path) {
    if (!path || strlen(path) == 0) return false;
    DWORD dwAttrib = GetFileAttributesA(path);
    return (dwAttrib != INVALID_FILE_ATTRIBUTES && !(dwAttrib & FILE_ATTRIBUTE_DIRECTORY));
}

int make_dir(const char *path) {
    if (!path || strlen(path) == 0) return -1;
    if (dir_exists(path)) return 0;
    if (CreateDirectoryA(path, NULL) || GetLastError() == ERROR_ALREADY_EXISTS) {
        return 0;
    }
    return -1;
}

int make_dir_recursive(const char *path) {
    if (!path || strlen(path) == 0) return -1;
    if (dir_exists(path)) return 0;

    char temp[MAX_PATH_LEN];
    path_normalize(path, temp, sizeof(temp));

    size_t len = strlen(temp);
    for (size_t i = 0; i < len; i++) {
        if (temp[i] == '\\' || temp[i] == '/') {
            if (i == 2 && temp[1] == ':') {
                /* Skip drive root e.g. "C:\" */
                continue;
            }
            char save = temp[i];
            temp[i] = '\0';
            if (strlen(temp) > 0 && !dir_exists(temp)) {
                CreateDirectoryA(temp, NULL);
            }
            temp[i] = save;
        }
    }

    if (!dir_exists(temp)) {
        if (!CreateDirectoryA(temp, NULL) && GetLastError() != ERROR_ALREADY_EXISTS) {
            return -1;
        }
    }
    return 0;
}

int get_file_size_safe(const char *path, uint64_t *out_size) {
    if (!path || !out_size) return -1;

    WIN32_FILE_ATTRIBUTE_DATA fad;
    if (!GetFileAttributesExA(path, GetFileExInfoStandard, &fad)) {
        *out_size = 0;
        return -1;
    }

    *out_size = ((uint64_t)fad.nFileSizeHigh << 32) | (uint64_t)fad.nFileSizeLow;
    return 0;
}

void path_normalize(const char *in_path, char *out_path, size_t max_len) {
    if (!in_path || !out_path || max_len == 0) return;

    size_t in_len = strlen(in_path);
    size_t out_idx = 0;

    for (size_t i = 0; i < in_len && out_idx + 1 < max_len; i++) {
        char c = in_path[i];
        if (c == '/') {
            c = '\\';
        }
        /* Collapse consecutive backslashes unless at the start (UNC path) */
        if (c == '\\' && out_idx > 0 && out_path[out_idx - 1] == '\\') {
            if (out_idx == 1) {
                /* Preserve leading \\ for UNC */
            } else {
                continue;
            }
        }
        out_path[out_idx++] = c;
    }
    out_path[out_idx] = '\0';

    /* Remove trailing backslash unless it's root e.g. "C:\" */
    while (out_idx > 0 && out_path[out_idx - 1] == '\\') {
        if (out_idx == 3 && out_path[1] == ':') {
            break;
        }
        out_path[--out_idx] = '\0';
    }
}

void path_combine(char *out, size_t max_len, const char *part1, const char *part2) {
    if (!out || max_len == 0) return;

    char norm1[MAX_PATH_LEN];
    char norm2[MAX_PATH_LEN];
    path_normalize(part1 ? part1 : "", norm1, sizeof(norm1));
    path_normalize(part2 ? part2 : "", norm2, sizeof(norm2));

    if (strlen(norm1) == 0) {
        str_copy_safe(out, norm2, max_len);
        return;
    }
    if (strlen(norm2) == 0) {
        str_copy_safe(out, norm1, max_len);
        return;
    }

    const char *p2 = norm2;
    while (*p2 == '\\') {
        p2++;
    }

    snprintf(out, max_len, "%s\\%s", norm1, p2);
}

int get_absolute_path(const char *path, char *out_abs, size_t max_len) {
    if (!path || !out_abs || max_len == 0) return -1;

    DWORD res = GetFullPathNameA(path, (DWORD)max_len, out_abs, NULL);
    if (res == 0 || res >= max_len) {
        return -1;
    }
    path_normalize(out_abs, out_abs, max_len);
    return 0;
}

bool is_subpath(const char *parent_path, const char *child_path) {
    if (!parent_path || !child_path) return false;

    char abs_parent[MAX_PATH_LEN];
    char abs_child[MAX_PATH_LEN];

    if (get_absolute_path(parent_path, abs_parent, sizeof(abs_parent)) != 0) return false;
    if (get_absolute_path(child_path, abs_child, sizeof(abs_child)) != 0) return false;

    size_t parent_len = strlen(abs_parent);
    size_t child_len = strlen(abs_child);

    if (_strnicmp(abs_parent, abs_child, parent_len) != 0) {
        return false;
    }

    /* Either identical or child continues with backslash separator */
    if (child_len == parent_len) {
        return true;
    }
    if (abs_child[parent_len] == '\\') {
        return true;
    }

    return false;
}

int copy_file_safe(const char *src_path, const char *dst_path, const char *expected_checksum) {
    if (!src_path || !dst_path) return -1;

    /* Ensure target parent directory exists */
    char dir_buf[MAX_PATH_LEN];
    str_copy_safe(dir_buf, dst_path, sizeof(dir_buf));
    char *last_slash = strrchr(dir_buf, '\\');
    if (!last_slash) {
        last_slash = strrchr(dir_buf, '/');
    }
    if (last_slash) {
        *last_slash = '\0';
        if (make_dir_recursive(dir_buf) != 0) {
            return -1;
        }
    }

    /* Open source file */
    FILE *src_file = fopen(src_path, "rb");
    if (!src_file) {
        return -1;
    }

    /* Use a temporary file name to guarantee atomic write */
    char temp_dst[MAX_PATH_LEN + 16];
    snprintf(temp_dst, sizeof(temp_dst), "%s.tmp_copy", dst_path);

    FILE *dst_file = fopen(temp_dst, "wb");
    if (!dst_file) {
        fclose(src_file);
        return -1;
    }

    uint8_t *buffer = (uint8_t *)malloc(SHA256_BUFFER_SIZE);
    if (!buffer) {
        fclose(src_file);
        fclose(dst_file);
        DeleteFileA(temp_dst);
        return -1;
    }

    size_t bytes_read = 0;
    bool write_error = false;
    while ((bytes_read = fread(buffer, 1, SHA256_BUFFER_SIZE, src_file)) > 0) {
        if (fwrite(buffer, 1, bytes_read, dst_file) != bytes_read) {
            write_error = true;
            break;
        }
    }

    free(buffer);
    fclose(src_file);
    fclose(dst_file);

    if (write_error) {
        DeleteFileA(temp_dst);
        return -1;
    }

    /* Optional checksum verification of copied temporary file */
    if (expected_checksum && strlen(expected_checksum) == 64) {
        char verify_hash[65];
        if (calculate_file_checksum(temp_dst, verify_hash) != 0 ||
            !compare_checksums(expected_checksum, verify_hash)) {
            /* Checksum mismatch! Corrupted or altered during copy */
            DeleteFileA(temp_dst);
            return -1;
        }
    }

    /* Replace destination file atomically */
    if (MoveFileExA(temp_dst, dst_path, MOVEFILE_REPLACE_EXISTING | MOVEFILE_COPY_ALLOWED) == 0) {
        /* Fallback if MoveFileEx fails: delete destination first and rename */
        DeleteFileA(dst_path);
        if (rename(temp_dst, dst_path) != 0) {
            DeleteFileA(temp_dst);
            return -1;
        }
    }

    return 0;
}

static int traverse_helper(const char *root_dir, const char *current_rel_prefix,
                           file_walk_callback callback, void *user_data, int *file_count) {
    char search_pattern[MAX_PATH_LEN];
    char current_full_dir[MAX_PATH_LEN];

    if (strlen(current_rel_prefix) == 0) {
        str_copy_safe(current_full_dir, root_dir, sizeof(current_full_dir));
    } else {
        path_combine(current_full_dir, sizeof(current_full_dir), root_dir, current_rel_prefix);
    }

    path_combine(search_pattern, sizeof(search_pattern), current_full_dir, "*.*");

    WIN32_FIND_DATAA find_data;
    HANDLE hFind = FindFirstFileA(search_pattern, &find_data);
    if (hFind == INVALID_HANDLE_VALUE) {
        return -1;
    }

    do {
        /* Ignore . and .. */
        if (strcmp(find_data.cFileName, ".") == 0 || strcmp(find_data.cFileName, "..") == 0) {
            continue;
        }

        char child_rel[MAX_PATH_LEN];
        if (strlen(current_rel_prefix) == 0) {
            str_copy_safe(child_rel, find_data.cFileName, sizeof(child_rel));
        } else {
            path_combine(child_rel, sizeof(child_rel), current_rel_prefix, find_data.cFileName);
        }

        if (find_data.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY) {
            /* Recurse into subdirectories */
            traverse_helper(root_dir, child_rel, callback, user_data, file_count);
        } else {
            /* Regular file */
            char child_full[MAX_PATH_LEN];
            path_combine(child_full, sizeof(child_full), root_dir, child_rel);
            uint64_t fsize = ((uint64_t)find_data.nFileSizeHigh << 32) | (uint64_t)find_data.nFileSizeLow;

            if (callback) {
                callback(child_full, child_rel, fsize, user_data);
            }
            if (file_count) {
                (*file_count)++;
            }
        }
    } while (FindNextFileA(hFind, &find_data) != 0);

    FindClose(hFind);
    return 0;
}

int traverse_directory_recursive(const char *root_dir, const char *current_rel_prefix,
                                 file_walk_callback callback, void *user_data) {
    if (!root_dir || !dir_exists(root_dir)) {
        return -1;
    }

    int count = 0;
    int res = traverse_helper(root_dir, current_rel_prefix ? current_rel_prefix : "", callback, user_data, &count);
    if (res != 0) return -1;
    return count;
}
