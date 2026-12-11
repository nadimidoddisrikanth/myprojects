#include "../include/version_manager.h"
#include "../include/filesystem.h"
#include "../include/checksum.h"
#include "../include/logger.h"
#include "../include/utils.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <windows.h>

#define INITIAL_CAPACITY 64

void vm_init_index(VersionIndex *idx) {
    if (!idx) return;
    idx->capacity = INITIAL_CAPACITY;
    idx->count = 0;
    idx->records = (VersionRecord *)malloc(sizeof(VersionRecord) * idx->capacity);
    if (!idx->records) {
        idx->capacity = 0;
    }
}

void vm_free_index(VersionIndex *idx) {
    if (!idx) return;
    if (idx->records) {
        free(idx->records);
        idx->records = NULL;
    }
    idx->count = 0;
    idx->capacity = 0;
}

static bool vm_ensure_capacity(VersionIndex *idx) {
    if (idx->count < idx->capacity) return true;

    int new_cap = (idx->capacity == 0) ? INITIAL_CAPACITY : idx->capacity * 2;
    VersionRecord *new_recs = (VersionRecord *)realloc(idx->records, sizeof(VersionRecord) * new_cap);
    if (!new_recs) {
        return false;
    }
    idx->records = new_recs;
    idx->capacity = new_cap;
    return true;
}

/* Helper to parse a CSV field, supporting optional quoted strings */
static const char *parse_csv_field(const char *cursor, char *out_field, size_t max_len) {
    if (!cursor || *cursor == '\0') {
        out_field[0] = '\0';
        return NULL;
    }

    size_t out_idx = 0;
    if (*cursor == '"') {
        /* Quoted field */
        cursor++;
        while (*cursor != '\0') {
            if (*cursor == '"') {
                if (*(cursor + 1) == '"') {
                    if (out_idx + 1 < max_len) out_field[out_idx++] = '"';
                    cursor += 2;
                } else {
                    cursor++; /* End quote */
                    break;
                }
            } else {
                if (out_idx + 1 < max_len) out_field[out_idx++] = *cursor;
                cursor++;
            }
        }
        if (*cursor == ',') cursor++;
    } else {
        /* Unquoted field */
        while (*cursor != '\0' && *cursor != ',' && *cursor != '\r' && *cursor != '\n') {
            if (out_idx + 1 < max_len) out_field[out_idx++] = *cursor;
            cursor++;
        }
        if (*cursor == ',') cursor++;
    }
    out_field[out_idx] = '\0';
    return cursor;
}

/* Helper to write a CSV field safely */
static void write_csv_field(FILE *f, const char *field, bool is_last) {
    bool needs_quotes = (strchr(field, ',') != NULL || strchr(field, '"') != NULL || strchr(field, ' ') != NULL);
    if (!needs_quotes) {
        fprintf(f, "%s%s", field, is_last ? "\n" : ",");
    } else {
        fputc('"', f);
        for (const char *p = field; *p != '\0'; p++) {
            if (*p == '"') {
                fputc('"', f);
            }
            fputc(*p, f);
        }
        fprintf(f, "\"%s", is_last ? "\n" : ",");
    }
}

int vm_load_index(VersionIndex *idx, const char *backup_dir) {
    if (!idx || !backup_dir) return -1;

    char meta_path[MAX_PATH_LEN];
    path_combine(meta_path, sizeof(meta_path), backup_dir, METADATA_FILENAME);

    FILE *f = fopen(meta_path, "r");
    if (!f) {
        /* Index file does not exist yet; it will be created on first backup */
        return 0;
    }

    char line[MAX_LINE_LEN];
    bool is_header = true;
    while (fgets(line, sizeof(line), f)) {
        if (is_header) {
            is_header = false;
            continue; /* Skip CSV header */
        }

        char *trimmed = str_trim(line);
        if (strlen(trimmed) == 0) continue;

        VersionRecord rec;
        memset(&rec, 0, sizeof(rec));

        char f_rel[512], f_ver[32], f_time[64], f_size[64], f_sha[128], f_stat[32], f_storage[512];
        const char *p = trimmed;

        p = parse_csv_field(p, f_rel, sizeof(f_rel));
        p = parse_csv_field(p, f_ver, sizeof(f_ver));
        p = parse_csv_field(p, f_time, sizeof(f_time));
        p = parse_csv_field(p, f_size, sizeof(f_size));
        p = parse_csv_field(p, f_sha, sizeof(f_sha));
        p = parse_csv_field(p, f_stat, sizeof(f_stat));
        p = parse_csv_field(p, f_storage, sizeof(f_storage));

        if (strlen(f_rel) > 0 && strlen(f_sha) == 64) {
            path_normalize(f_rel, rec.rel_path, sizeof(rec.rel_path));
            rec.version_num = atoi(f_ver);
            str_copy_safe(rec.timestamp, f_time, sizeof(rec.timestamp));
            rec.file_size = (uint64_t)_strtoui64(f_size, NULL, 10);
            str_copy_safe(rec.checksum, f_sha, sizeof(rec.checksum));
            str_copy_safe(rec.status, (strlen(f_stat) > 0) ? f_stat : "ACTIVE", sizeof(rec.status));
            path_normalize(f_storage, rec.storage_rel_path, sizeof(rec.storage_rel_path));

            if (vm_ensure_capacity(idx)) {
                idx->records[idx->count++] = rec;
            }
        }
    }

    fclose(f);
    return 0;
}

int vm_save_index(const VersionIndex *idx, const char *backup_dir) {
    if (!idx || !backup_dir) return -1;

    char meta_path[MAX_PATH_LEN];
    char temp_path[MAX_PATH_LEN + 64];
    path_combine(meta_path, sizeof(meta_path), backup_dir, METADATA_FILENAME);
    snprintf(temp_path, sizeof(temp_path), "%s.tmp", meta_path);

    /* Make sure backup directory exists */
    make_dir_recursive(backup_dir);

    FILE *f = fopen(temp_path, "w");
    if (!f) {
        logger_log(LOG_LEVEL_ERROR, LOG_OP_ERROR, NULL, "Failed to create temporary metadata file '%s'", temp_path);
        return -1;
    }

    /* Write CSV header */
    fprintf(f, "rel_path,version_num,timestamp,file_size,sha256,status,storage_rel_path\n");

    for (int i = 0; i < idx->count; i++) {
        const VersionRecord *r = &idx->records[i];
        write_csv_field(f, r->rel_path, false);
        char ver_str[16];
        snprintf(ver_str, sizeof(ver_str), "%d", r->version_num);
        write_csv_field(f, ver_str, false);
        write_csv_field(f, r->timestamp, false);
        char size_str[32];
        snprintf(size_str, sizeof(size_str), "%llu", (unsigned long long)r->file_size);
        write_csv_field(f, size_str, false);
        write_csv_field(f, r->checksum, false);
        write_csv_field(f, r->status, false);
        write_csv_field(f, r->storage_rel_path, true);
    }

    fclose(f);

    /* Atomically replace original metadata file */
    if (MoveFileExA(temp_path, meta_path, MOVEFILE_REPLACE_EXISTING | MOVEFILE_COPY_ALLOWED) == 0) {
        DeleteFileA(meta_path);
        if (rename(temp_path, meta_path) != 0) {
            DeleteFileA(temp_path);
            return -1;
        }
    }

    return 0;
}

bool vm_get_latest_version(const VersionIndex *idx, const char *rel_path, VersionRecord *out_record) {
    if (!idx || !rel_path) return false;

    char norm_rel[MAX_PATH_LEN];
    path_normalize(rel_path, norm_rel, sizeof(norm_rel));

    int best_ver = -1;
    int best_idx = -1;

    for (int i = 0; i < idx->count; i++) {
        if (_stricmp(idx->records[i].rel_path, norm_rel) == 0) {
            if (idx->records[i].version_num > best_ver) {
                best_ver = idx->records[i].version_num;
                best_idx = i;
            }
        }
    }

    if (best_idx != -1) {
        if (out_record) {
            *out_record = idx->records[best_idx];
        }
        return true;
    }

    return false;
}

int vm_get_all_versions_for_file(const VersionIndex *idx, const char *rel_path, const VersionRecord **out_records, int max_records) {
    if (!idx || !rel_path || !out_records || max_records <= 0) return 0;

    char norm_rel[MAX_PATH_LEN];
    path_normalize(rel_path, norm_rel, sizeof(norm_rel));

    int match_count = 0;
    for (int i = 0; i < idx->count && match_count < max_records; i++) {
        if (_stricmp(idx->records[i].rel_path, norm_rel) == 0) {
            out_records[match_count++] = &idx->records[i];
        }
    }

    /* Sort matching records ascending by version_num using simple selection sort */
    for (int i = 0; i < match_count - 1; i++) {
        for (int j = i + 1; j < match_count; j++) {
            if (out_records[i]->version_num > out_records[j]->version_num) {
                const VersionRecord *tmp = out_records[i];
                out_records[i] = out_records[j];
                out_records[j] = tmp;
            }
        }
    }

    return match_count;
}

int vm_get_unique_files(const VersionIndex *idx, char ***out_paths, int *out_count) {
    if (!idx || !out_paths || !out_count) return -1;

    *out_paths = NULL;
    *out_count = 0;

    if (idx->count == 0) return 0;

    char **paths = (char **)malloc(sizeof(char *) * idx->count);
    if (!paths) return -1;

    int unique = 0;
    for (int i = 0; i < idx->count; i++) {
        const char *curr = idx->records[i].rel_path;
        bool exists = false;
        for (int j = 0; j < unique; j++) {
            if (_stricmp(paths[j], curr) == 0) {
                exists = true;
                break;
            }
        }
        if (!exists) {
            paths[unique] = (char *)malloc(MAX_PATH_LEN);
            if (paths[unique]) {
                str_copy_safe(paths[unique], curr, MAX_PATH_LEN);
                unique++;
            }
        }
    }

    *out_paths = paths;
    *out_count = unique;
    return 0;
}

void vm_free_path_list(char **paths, int count) {
    if (!paths) return;
    for (int i = 0; i < count; i++) {
        if (paths[i]) free(paths[i]);
    }
    free(paths);
}

int vm_add_version(VersionIndex *idx, const char *rel_path, int version_num,
                   const char *timestamp, uint64_t file_size,
                   const char *checksum, const char *status,
                   const char *storage_rel_path) {
    if (!idx || !rel_path || !checksum || !storage_rel_path) return -1;

    if (!vm_ensure_capacity(idx)) return -1;

    VersionRecord *rec = &idx->records[idx->count];
    path_normalize(rel_path, rec->rel_path, sizeof(rec->rel_path));
    rec->version_num = version_num;
    str_copy_safe(rec->timestamp, timestamp, sizeof(rec->timestamp));
    rec->file_size = file_size;
    str_copy_safe(rec->checksum, checksum, sizeof(rec->checksum));
    str_copy_safe(rec->status, status ? status : "ACTIVE", sizeof(rec->status));
    path_normalize(storage_rel_path, rec->storage_rel_path, sizeof(rec->storage_rel_path));

    idx->count++;
    return 0;
}

void vm_generate_version_path(const char *backup_dir, const char *rel_path, int version_num,
                              char *out_full_path, char *out_storage_rel, size_t max_len) {
    char norm_rel[MAX_PATH_LEN];
    path_normalize(rel_path, norm_rel, sizeof(norm_rel));

    /* Find original file extension */
    const char *ext = strrchr(norm_rel, '.');
    if (!ext || strchr(ext, '\\') != NULL) {
        ext = ""; /* No extension */
    }

    /* Example relative storage path:
       versions\Folder\file.txt\version_000001.txt */
    char storage_rel[MAX_PATH_LEN * 2];
    snprintf(storage_rel, sizeof(storage_rel), "versions\\%s\\version_%06d%s", norm_rel, version_num, ext);

    if (out_storage_rel) {
        path_normalize(storage_rel, out_storage_rel, max_len);
    }

    if (out_full_path) {
        path_combine(out_full_path, max_len, backup_dir, storage_rel);
        path_normalize(out_full_path, out_full_path, max_len);
    }
}

void vm_update_status(VersionIndex *idx, const char *rel_path, const char *status) {
    if (!idx || !rel_path || !status) return;

    char norm_rel[MAX_PATH_LEN];
    path_normalize(rel_path, norm_rel, sizeof(norm_rel));

    for (int i = 0; i < idx->count; i++) {
        if (_stricmp(idx->records[i].rel_path, norm_rel) == 0) {
            str_copy_safe(idx->records[i].status, status, sizeof(idx->records[i].status));
        }
    }
}

uint64_t vm_calculate_total_storage_size(const VersionIndex *idx) {
    if (!idx) return 0;
    uint64_t total = 0;
    for (int i = 0; i < idx->count; i++) {
        total += idx->records[i].file_size;
    }
    return total;
}

/* Helper context for rebuild traversal */
typedef struct {
    VersionIndex *idx;
    char versions_root[MAX_PATH_LEN];
    int recovered_count;
} RebuildContext;

static void rebuild_walk_callback(const char *full_path, const char *rel_path, uint64_t file_size, void *user_data) {
    RebuildContext *ctx = (RebuildContext *)user_data;

    /* rel_path is relative to versions_root, e.g. "Folder\file.txt\version_000001.txt" */
    char norm[MAX_PATH_LEN];
    path_normalize(rel_path, norm, sizeof(norm));

    char *last_sep = strrchr(norm, '\\');
    if (!last_sep) return;

    *last_sep = '\0';
    const char *orig_rel = norm;
    const char *vfile = last_sep + 1;

    /* Parse version number from "version_000001" */
    if (_strnicmp(vfile, "version_", 8) != 0) return;

    int ver_num = atoi(vfile + 8);
    if (ver_num <= 0) return;

    char hash[65];
    if (calculate_file_checksum(full_path, hash) != 0) {
        return;
    }

    char storage_rel[MAX_PATH_LEN * 2];
    snprintf(storage_rel, sizeof(storage_rel), "versions\\%s\\%s", orig_rel, vfile);

    char time_str[MAX_TIME_STR];
    get_current_timestamp(time_str, sizeof(time_str));

    vm_add_version(ctx->idx, orig_rel, ver_num, time_str, file_size, hash, "ACTIVE", storage_rel);
    ctx->recovered_count++;
}

int vm_rebuild_index_from_disk(VersionIndex *idx, const char *backup_dir) {
    if (!idx || !backup_dir) return -1;

    char versions_dir[MAX_PATH_LEN];
    path_combine(versions_dir, sizeof(versions_dir), backup_dir, "versions");

    if (!dir_exists(versions_dir)) {
        return 0;
    }

    RebuildContext ctx;
    ctx.idx = idx;
    str_copy_safe(ctx.versions_root, versions_dir, sizeof(ctx.versions_root));
    ctx.recovered_count = 0;

    traverse_directory_recursive(versions_dir, "", rebuild_walk_callback, &ctx);
    if (ctx.recovered_count > 0) {
        vm_save_index(idx, backup_dir);
    }
    return ctx.recovered_count;
}
