#include "../include/config.h"
#include "../include/filesystem.h"
#include "../include/logger.h"
#include "../include/utils.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

void config_set_defaults(AppConfig *cfg) {
    if (!cfg) return;
    str_copy_safe(cfg->source_dir, DEFAULT_SOURCE_DIR, sizeof(cfg->source_dir));
    str_copy_safe(cfg->backup_dir, DEFAULT_BACKUP_DIR, sizeof(cfg->backup_dir));
    cfg->auto_interval_sec = DEFAULT_INTERVAL_SEC;
}

int config_load(AppConfig *cfg, const char *filename) {
    if (!cfg) return -1;
    config_set_defaults(cfg);

    const char *cfg_path = filename ? filename : DEFAULT_CONFIG_FILE;
    FILE *f = fopen(cfg_path, "r");
    if (!f) {
        /* Config file doesn't exist yet, save default */
        config_save(cfg, cfg_path);
        logger_log(LOG_LEVEL_INFO, LOG_OP_CONFIG, NULL, "Created default configuration file: %s", cfg_path);
        return 0;
    }

    char line[MAX_LINE_LEN];
    while (fgets(line, sizeof(line), f)) {
        char *trimmed = str_trim(line);
        if (trimmed[0] == '#' || trimmed[0] == ';' || trimmed[0] == '\0') {
            continue; /* Skip comments and blank lines */
        }

        char *eq = strchr(trimmed, '=');
        if (eq) {
            *eq = '\0';
            char *key = str_trim(trimmed);
            char *val = str_trim(eq + 1);

            if (_stricmp(key, "source_dir") == 0) {
                path_normalize(val, cfg->source_dir, sizeof(cfg->source_dir));
            } else if (_stricmp(key, "backup_dir") == 0) {
                path_normalize(val, cfg->backup_dir, sizeof(cfg->backup_dir));
            } else if (_stricmp(key, "auto_interval_sec") == 0) {
                int sec = atoi(val);
                if (sec > 0) {
                    cfg->auto_interval_sec = sec;
                }
            }
        }
    }
    fclose(f);
    logger_log(LOG_LEVEL_INFO, LOG_OP_CONFIG, NULL,
               "Loaded configuration: Source='%s', Backup='%s', Interval=%ds",
               cfg->source_dir, cfg->backup_dir, cfg->auto_interval_sec);
    return 0;
}

int config_save(const AppConfig *cfg, const char *filename) {
    if (!cfg) return -1;

    const char *cfg_path = filename ? filename : DEFAULT_CONFIG_FILE;
    FILE *f = fopen(cfg_path, "w");
    if (!f) {
        logger_log(LOG_LEVEL_ERROR, LOG_OP_CONFIG, NULL, "Failed to open '%s' for writing configuration", cfg_path);
        return -1;
    }

    fprintf(f, "# =====================================================================\n");
    fprintf(f, "# Automatic File Backup and Recovery System - Configuration File\n");
    fprintf(f, "# =====================================================================\n");
    fprintf(f, "# Note: Use relative paths (e.g. source) or absolute paths (e.g. C:\\Data)\n");
    fprintf(f, "# Avoid trailing slashes. Paths with spaces do not require quotes.\n");
    fprintf(f, "#\n\n");
    fprintf(f, "source_dir = %s\n", cfg->source_dir);
    fprintf(f, "backup_dir = %s\n", cfg->backup_dir);
    fprintf(f, "auto_interval_sec = %d\n", cfg->auto_interval_sec);

    fclose(f);
    return 0;
}

bool config_validate(const AppConfig *cfg, char *error_buf, size_t buf_size) {
    if (!cfg) {
        if (error_buf) snprintf(error_buf, buf_size, "Null configuration pointer.");
        return false;
    }

    if (strlen(cfg->source_dir) == 0) {
        if (error_buf) snprintf(error_buf, buf_size, "Source directory path cannot be empty.");
        return false;
    }

    if (strlen(cfg->backup_dir) == 0) {
        if (error_buf) snprintf(error_buf, buf_size, "Backup directory path cannot be empty.");
        return false;
    }

    if (cfg->auto_interval_sec <= 0) {
        if (error_buf) snprintf(error_buf, buf_size, "Periodic backup interval must be greater than 0 seconds.");
        return false;
    }

    /* Check if source directory exists */
    if (!dir_exists(cfg->source_dir)) {
        if (error_buf) snprintf(error_buf, buf_size, "Source directory does not exist: '%s'", cfg->source_dir);
        return false;
    }

    /* Check canonical absolute paths to prevent recursion and collisions */
    char abs_source[MAX_PATH_LEN];
    char abs_backup[MAX_PATH_LEN];

    if (get_absolute_path(cfg->source_dir, abs_source, sizeof(abs_source)) != 0) {
        if (error_buf) snprintf(error_buf, buf_size, "Failed to resolve absolute path for source: '%s'", cfg->source_dir);
        return false;
    }

    if (get_absolute_path(cfg->backup_dir, abs_backup, sizeof(abs_backup)) != 0) {
        if (error_buf) snprintf(error_buf, buf_size, "Failed to resolve absolute path for backup: '%s'", cfg->backup_dir);
        return false;
    }

    if (_stricmp(abs_source, abs_backup) == 0) {
        if (error_buf) snprintf(error_buf, buf_size,
                                "REJECTED: Source and Backup directories are identical ('%s'). Backing up into itself is disallowed.",
                                abs_source);
        return false;
    }

    if (is_subpath(abs_source, abs_backup)) {
        if (error_buf) snprintf(error_buf, buf_size,
                                "REJECTED: Backup folder ('%s') is located inside the Source folder ('%s'). This would cause an infinite backup loop.",
                                abs_backup, abs_source);
        return false;
    }

    if (is_subpath(abs_backup, abs_source)) {
        if (error_buf) snprintf(error_buf, buf_size,
                                "REJECTED: Source folder ('%s') is located inside the Backup folder ('%s').",
                                abs_source, abs_backup);
        return false;
    }

    return true;
}

void config_explain_path_rules(void) {
    printf("\n------------------------------------------------------------------------\n");
    printf("                  WINDOWS PATH RESTRICTIONS & GUIDELINES                \n");
    printf("------------------------------------------------------------------------\n");
    printf(" 1. Directory Separator: Either '/' or '\\' is accepted; both are normalized to '\\'.\n");
    printf(" 2. Forbidden Characters: Do not use < > \" | ? * in directory or file names.\n");
    printf(" 3. Reserved Windows Names: Avoid CON, PRN, AUX, NUL, COM1-COM9, LPT1-LPT9.\n");
    printf(" 4. Spaces: Paths with spaces are supported and do NOT need surrounding quotes.\n");
    printf(" 5. Safety Rule: The backup destination CANNOT be inside the source directory.\n");
    printf(" 6. Relative Paths: E.g., 'source' or 'backups' refer to the application directory.\n");
    printf(" 7. Absolute Paths: E.g., 'D:\\CollegeProjects\\SourceFolder' are fully supported.\n");
    printf("------------------------------------------------------------------------\n");
}

void config_interactive_menu(AppConfig *cfg, const char *filename) {
    char input[MAX_PATH_LEN];
    char err[512];

    while (1) {
        printf("\n========================================================================\n");
        printf("                       FOLDER & SYSTEM CONFIGURATION                     \n");
        printf("========================================================================\n");
        printf(" [1] Source Directory       : %s\n", cfg->source_dir);
        printf(" [2] Backup Destination     : %s\n", cfg->backup_dir);
        printf(" [3] Auto-Backup Interval   : %d seconds\n", cfg->auto_interval_sec);
        printf(" [4] View Windows Path Rules & Constraints\n");
        printf(" [5] Validate Current Configuration\n");
        printf(" [6] Save & Return to Main Menu\n");
        printf("========================================================================\n");
        printf("Select an option (1-6): ");
        fflush(stdout);

        if (read_line_bounded(input, sizeof(input)) <= 0) {
            continue;
        }

        int choice = atoi(input);
        if (choice == 1) {
            printf("\nEnter new Source Directory (current: %s): ", cfg->source_dir);
            fflush(stdout);
            if (read_line_bounded(input, sizeof(input)) > 0) {
                char trimmed[MAX_PATH_LEN];
                path_normalize(str_trim(input), trimmed, sizeof(trimmed));
                if (!dir_exists(trimmed)) {
                    printf("\n[WARNING] Directory '%s' does not currently exist.\nWould you like to create it now? (y/n): ", trimmed);
                    fflush(stdout);
                    char resp[16];
                    read_line_bounded(resp, sizeof(resp));
                    if (tolower((unsigned char)resp[0]) == 'y') {
                        if (make_dir_recursive(trimmed) == 0) {
                            printf("[SUCCESS] Created source directory '%s'.\n", trimmed);
                            str_copy_safe(cfg->source_dir, trimmed, sizeof(cfg->source_dir));
                        } else {
                            printf("[ERROR] Failed to create source directory '%s'. Check permissions.\n", trimmed);
                        }
                    }
                } else {
                    str_copy_safe(cfg->source_dir, trimmed, sizeof(cfg->source_dir));
                    printf("[OK] Source directory updated to '%s'.\n", cfg->source_dir);
                }
            }
        } else if (choice == 2) {
            printf("\nEnter new Backup Destination Directory (current: %s): ", cfg->backup_dir);
            fflush(stdout);
            if (read_line_bounded(input, sizeof(input)) > 0) {
                char trimmed[MAX_PATH_LEN];
                path_normalize(str_trim(input), trimmed, sizeof(trimmed));
                if (!dir_exists(trimmed)) {
                    printf("Destination folder does not exist yet; it will be created automatically upon backup.\n");
                }
                str_copy_safe(cfg->backup_dir, trimmed, sizeof(cfg->backup_dir));
                printf("[OK] Backup destination updated to '%s'.\n", cfg->backup_dir);
            }
        } else if (choice == 3) {
            printf("\nEnter periodic backup interval in seconds (5 - 3600, current: %d): ", cfg->auto_interval_sec);
            fflush(stdout);
            if (read_line_bounded(input, sizeof(input)) > 0) {
                int sec = atoi(input);
                if (sec >= 5 && sec <= 86400) {
                    cfg->auto_interval_sec = sec;
                    printf("[OK] Auto-backup interval set to %d seconds.\n", sec);
                } else {
                    printf("[ERROR] Invalid interval. Please enter a value between 5 and 86400 seconds.\n");
                }
            }
        } else if (choice == 4) {
            config_explain_path_rules();
            press_enter_to_continue();
        } else if (choice == 5) {
            if (config_validate(cfg, err, sizeof(err))) {
                printf("\n[SUCCESS] Configuration is valid and safe!\n");
            } else {
                printf("\n[VALIDATION FAILED] %s\n", err);
            }
            press_enter_to_continue();
        } else if (choice == 6) {
            if (!config_validate(cfg, err, sizeof(err))) {
                printf("\n[CONFIGURATION WARNING] %s\n", err);
                printf("Save anyway? (y/n): ");
                fflush(stdout);
                char resp[16];
                read_line_bounded(resp, sizeof(resp));
                if (tolower((unsigned char)resp[0]) != 'y') {
                    continue;
                }
            }
            config_save(cfg, filename);
            printf("\n[OK] Configuration successfully saved to '%s'.\n", filename);
            break;
        } else {
            printf("\nInvalid selection. Please choose an option from 1 to 6.\n");
        }
    }
}
