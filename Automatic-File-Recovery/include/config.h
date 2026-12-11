#ifndef CONFIG_H
#define CONFIG_H

#include <stddef.h>
#include <stdbool.h>

#define DEFAULT_CONFIG_FILE "config.txt"
#define DEFAULT_SOURCE_DIR "source"
#define DEFAULT_BACKUP_DIR "backups"
#define DEFAULT_INTERVAL_SEC 30

typedef struct {
    char source_dir[512];
    char backup_dir[512];
    int auto_interval_sec;
} AppConfig;

/**
 * @brief Sets default values for the configuration struct.
 * @param cfg Pointer to AppConfig.
 */
void config_set_defaults(AppConfig *cfg);

/**
 * @brief Loads configuration from the specified file.
 * If file does not exist, creates it with sensible defaults.
 * @param cfg Pointer to AppConfig.
 * @param filename File path of config.txt.
 * @return 0 on success, -1 on failure.
 */
int config_load(AppConfig *cfg, const char *filename);

/**
 * @brief Saves configuration to file with helpful comments.
 * @param cfg Pointer to AppConfig.
 * @param filename File path of config.txt.
 * @return 0 on success, -1 on failure.
 */
int config_save(const AppConfig *cfg, const char *filename);

/**
 * @brief Validates configuration parameters.
 * Checks that source directory exists, backup dir is valid,
 * source and backup directories are not identical, and neither
 * directory is nested inside the other.
 * @param cfg Pointer to AppConfig.
 * @param error_buf Buffer to store diagnostic error messages.
 * @param buf_size Size of error_buf.
 * @return true if valid, false if invalid.
 */
bool config_validate(const AppConfig *cfg, char *error_buf, size_t buf_size);

/**
 * @brief Interactively prompts the user to view or update configuration settings.
 * @param cfg Pointer to AppConfig.
 * @param filename Path of config file to persist changes to.
 */
void config_interactive_menu(AppConfig *cfg, const char *filename);

/**
 * @brief Prints an explanation of Windows path restrictions and formatting tips.
 */
void config_explain_path_rules(void);

#endif /* CONFIG_H */
