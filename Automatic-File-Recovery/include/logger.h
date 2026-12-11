#ifndef LOGGER_H
#define LOGGER_H

#include <stddef.h>

typedef enum {
    LOG_LEVEL_INFO = 0,
    LOG_LEVEL_SUCCESS,
    LOG_LEVEL_SKIPPED,
    LOG_LEVEL_WARNING,
    LOG_LEVEL_ERROR
} LogLevel;

typedef enum {
    LOG_OP_INIT,
    LOG_OP_CONFIG,
    LOG_OP_BACKUP_START,
    LOG_OP_BACKUP_END,
    LOG_OP_NEW_FILE,
    LOG_OP_MODIFIED,
    LOG_OP_UNCHANGED,
    LOG_OP_MISSING,
    LOG_OP_RESTORE,
    LOG_OP_ERROR
} LogOperation;

/**
 * @brief Initialize the logger subsystem.
 * @param log_file Path to the log file (e.g. "backup_history.log").
 */
void logger_init(const char *log_file);

/**
 * @brief Appends a structured entry to the log file and optionally echoes to console.
 * Format: [YYYY-MM-DD HH:MM:SS] [STATUS] [OP_TYPE] [rel_path] message
 * @param level Status level (SUCCESS, SKIPPED, WARNING, ERROR, INFO).
 * @param op Operation type enum.
 * @param rel_path Relative file path (can be NULL or empty for general events).
 * @param format Format string.
 * @param ... Format arguments.
 */
void logger_log(LogLevel level, LogOperation op, const char *rel_path, const char *format, ...);

/**
 * @brief Prints the recent log entries to stdout.
 * @param num_entries Number of trailing entries to display.
 */
void logger_view_recent(int num_entries);

/**
 * @brief Retrieves the active log file path.
 * @return Path to current log file.
 */
const char *logger_get_filepath(void);

#endif /* LOGGER_H */
