#include "../include/logger.h"
#include "../include/utils.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdarg.h>

static char g_log_filepath[MAX_PATH_LEN] = "backup_history.log";

static const char *level_to_string(LogLevel level) {
    switch (level) {
        case LOG_LEVEL_INFO:    return "INFO";
        case LOG_LEVEL_SUCCESS: return "SUCCESS";
        case LOG_LEVEL_SKIPPED: return "SKIPPED";
        case LOG_LEVEL_WARNING: return "WARNING";
        case LOG_LEVEL_ERROR:   return "ERROR";
        default:                return "UNKNOWN";
    }
}

static const char *op_to_string(LogOperation op) {
    switch (op) {
        case LOG_OP_INIT:         return "INIT";
        case LOG_OP_CONFIG:       return "CONFIG";
        case LOG_OP_BACKUP_START: return "BACKUP_START";
        case LOG_OP_BACKUP_END:   return "BACKUP_END";
        case LOG_OP_NEW_FILE:     return "NEW_FILE";
        case LOG_OP_MODIFIED:     return "MODIFIED";
        case LOG_OP_UNCHANGED:    return "UNCHANGED";
        case LOG_OP_MISSING:      return "MISSING_DETECTED";
        case LOG_OP_RESTORE:      return "RESTORE";
        case LOG_OP_ERROR:        return "ERROR";
        default:                  return "OPERATION";
    }
}

void logger_init(const char *log_file) {
    if (log_file && strlen(log_file) > 0) {
        str_copy_safe(g_log_filepath, log_file, sizeof(g_log_filepath));
    }
}

const char *logger_get_filepath(void) {
    return g_log_filepath;
}

void logger_log(LogLevel level, LogOperation op, const char *rel_path, const char *format, ...) {
    char time_str[MAX_TIME_STR];
    get_current_timestamp(time_str, sizeof(time_str));

    char message[1024];
    va_list args;
    va_start(args, format);
    vsnprintf(message, sizeof(message), format, args);
    va_end(args);

    FILE *f = fopen(g_log_filepath, "a");
    if (f) {
        if (rel_path && strlen(rel_path) > 0) {
            fprintf(f, "[%s] [%-7s] [%-16s] [%s] %s\n",
                    time_str, level_to_string(level), op_to_string(op), rel_path, message);
        } else {
            fprintf(f, "[%s] [%-7s] [%-16s] [-] %s\n",
                    time_str, level_to_string(level), op_to_string(op), message);
        }
        fflush(f);
        fclose(f);
    }
}

void logger_view_recent(int num_entries) {
    if (num_entries <= 0) num_entries = 20;

    FILE *f = fopen(g_log_filepath, "r");
    if (!f) {
        printf("\nNo log file found at '%s'. (No backup activities recorded yet)\n", g_log_filepath);
        return;
    }

    /* Read all lines into a circular buffer or dynamic array to get last N */
    char **lines = (char **)malloc(sizeof(char *) * num_entries);
    if (!lines) {
        fclose(f);
        return;
    }
    for (int i = 0; i < num_entries; i++) {
        lines[i] = (char *)malloc(MAX_LINE_LEN);
        if (lines[i]) lines[i][0] = '\0';
    }

    int count = 0;
    char buffer[MAX_LINE_LEN];
    while (fgets(buffer, sizeof(buffer), f)) {
        /* Strip newline */
        size_t l = strlen(buffer);
        if (l > 0 && (buffer[l - 1] == '\n' || buffer[l - 1] == '\r')) {
            buffer[l - 1] = '\0';
        }
        int slot = count % num_entries;
        if (lines[slot]) {
            str_copy_safe(lines[slot], buffer, MAX_LINE_LEN);
        }
        count++;
    }
    fclose(f);

    printf("\n========================================================================================\n");
    printf("                    BACKUP HISTORY LOGS (Last %d Entries)\n", num_entries);
    printf(" Log File: %s\n", g_log_filepath);
    printf("========================================================================================\n");

    if (count == 0) {
        printf(" The log file is currently empty.\n");
    } else {
        int start = 0;
        int total_to_print = (count < num_entries) ? count : num_entries;
        if (count > num_entries) {
            start = count % num_entries;
        }

        for (int i = 0; i < total_to_print; i++) {
            int slot = (start + i) % num_entries;
            if (lines[slot] && lines[slot][0] != '\0') {
                printf(" %s\n", lines[slot]);
            }
        }
    }
    printf("========================================================================================\n");

    for (int i = 0; i < num_entries; i++) {
        if (lines[i]) free(lines[i]);
    }
    free(lines);
}
