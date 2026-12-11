#ifndef BACKUP_H
#define BACKUP_H

#include "config.h"
#include "version_manager.h"
#include <stdint.h>
#include <stdbool.h>

typedef struct {
    int files_scanned;
    int new_files_backed_up;
    int modified_files_versioned;
    int unchanged_files_skipped;
    int missing_files_detected;
    int failed_operations;
    uint64_t bytes_copied;
} BackupStats;

/**
 * @brief Resets the statistics counter to zeros.
 * @param stats Pointer to BackupStats.
 */
void backup_stats_init(BackupStats *stats);

/**
 * @brief Performs a full scan and backup pass of the source directory.
 * Discovers new, modified, unchanged, and missing files.
 * @param cfg Pointer to application configuration.
 * @param stats Pointer to BackupStats to record results.
 * @return 0 on success, -1 on critical error.
 */
int backup_perform_full_scan(const AppConfig *cfg, BackupStats *stats);

/**
 * @brief Starts the automatic periodic backup loop.
 * Prompts user for interval (or uses default), runs initial scan,
 * and loops until user presses Enter or 'q' to stop.
 * @param cfg Pointer to application configuration.
 */
void backup_run_periodic_mode(const AppConfig *cfg);

/**
 * @brief Prints an informative summary of a backup scan.
 * @param stats Pointer to BackupStats.
 */
void backup_print_summary(const BackupStats *stats);

/**
 * @brief Calculates and displays global repository statistics.
 * Computes active files, versions stored, total disk usage, and missing files.
 * @param cfg Pointer to application configuration.
 */
void backup_display_global_statistics(const AppConfig *cfg);

#endif /* BACKUP_H */
