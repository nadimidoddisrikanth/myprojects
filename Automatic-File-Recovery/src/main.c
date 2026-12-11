#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <windows.h>

#include "../include/config.h"
#include "../include/backup.h"
#include "../include/recovery.h"
#include "../include/version_manager.h"
#include "../include/logger.h"
#include "../include/checksum.h"
#include "../include/filesystem.h"
#include "../include/utils.h"

static void print_banner(void) {
    printf("\n");
    printf("========================================================================\n");
    printf("     AUTOMATIC FILE BACKUP AND RECOVERY SYSTEM (CBP PROJECT IN C)       \n");
    printf("========================================================================\n");
    printf("  Operating System : Windows 10/11   | Compiler : MinGW-w64 GCC (C11)   \n");
    printf("  Integrity Check  : SHA-256 Digest  | Storage  : Multi-Version Store   \n");
    printf("========================================================================\n");
}

static void print_menu(const AppConfig *cfg) {
    print_banner();
    printf(" CURRENT CONFIGURATION:\n");
    printf("  Source Folder : %-30s | Interval: %d sec\n", cfg->source_dir, cfg->auto_interval_sec);
    printf("  Backup Folder : %-30s\n", cfg->backup_dir);
    printf("========================================================================\n");
    printf(" 1. Configure Source and Backup Directories\n");
    printf(" 2. Perform Backup Immediately (Manual Scan)\n");
    printf(" 3. Start Automatic Periodic Backup\n");
    printf(" 4. View Backup History and Logs\n");
    printf(" 5. List Available Versions of a File\n");
    printf(" 6. Restore a Selected File Version\n");
    printf(" 7. Display Backup Statistics\n");
    printf(" 8. Exit Application\n");
    printf("========================================================================\n");
    printf(" Enter your choice (1-8): ");
    fflush(stdout);
}

int main(int argc, char *argv[]) {
    (void)argc;
    (void)argv;
    /* Set console code page to UTF-8 for clean output */
    SetConsoleOutputCP(CP_UTF8);

    /* Initialize logger */
    logger_init("backup_history.log");
    logger_log(LOG_LEVEL_INFO, LOG_OP_INIT, NULL, "Automatic File Backup and Recovery System initialized");

    /* Load configuration */
    AppConfig cfg;
    config_load(&cfg, DEFAULT_CONFIG_FILE);

    /* Ensure initial folders exist so beginner students don't face missing folder errors */
    if (!dir_exists(cfg.source_dir)) {
        make_dir_recursive(cfg.source_dir);
    }
    if (!dir_exists(cfg.backup_dir)) {
        make_dir_recursive(cfg.backup_dir);
    }

    char input[128];
    bool running = true;

    while (running) {
        print_menu(&cfg);

        if (read_line_bounded(input, sizeof(input)) <= 0) {
            continue;
        }

        char *trimmed = str_trim(input);
        if (strlen(trimmed) == 0) {
            continue;
        }

        int choice = atoi(trimmed);

        switch (choice) {
            case 1:
                /* Configure directories */
                config_interactive_menu(&cfg, DEFAULT_CONFIG_FILE);
                break;

            case 2: {
                /* Perform backup immediately */
                BackupStats stats;
                backup_perform_full_scan(&cfg, &stats);
                press_enter_to_continue();
                break;
            }

            case 3:
                /* Automatic periodic backup */
                backup_run_periodic_mode(&cfg);
                press_enter_to_continue();
                break;

            case 4:
                /* View logs */
                logger_view_recent(25);
                press_enter_to_continue();
                break;

            case 5:
                /* List versions */
                recovery_list_file_versions_interactive(&cfg);
                press_enter_to_continue();
                break;

            case 6:
                /* Restore file */
                recovery_interactive_wizard(&cfg);
                press_enter_to_continue();
                break;

            case 7:
                /* Display statistics */
                backup_display_global_statistics(&cfg);
                press_enter_to_continue();
                break;

            case 8:
                printf("\nExiting Automatic File Backup and Recovery System. Goodbye!\n");
                logger_log(LOG_LEVEL_INFO, LOG_OP_INIT, NULL, "Application terminated normally by user");
                running = false;
                break;

            default:
                printf("\n[ERROR] Invalid choice '%s'. Please enter a number between 1 and 8.\n", trimmed);
                press_enter_to_continue();
                break;
        }
    }

    return 0;
}
