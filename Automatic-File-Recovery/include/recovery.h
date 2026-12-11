#ifndef RECOVERY_H
#define RECOVERY_H

#include "config.h"
#include "version_manager.h"
#include <stdbool.h>

/**
 * @brief Interactive file recovery wizard.
 * Displays tracked files, lists available versions, prompts for target
 * destination, confirms overwrite if destination exists, copies safely,
 * and verifies integrity against SHA-256 metadata checksum.
 * @param cfg Pointer to application configuration.
 */
void recovery_interactive_wizard(const AppConfig *cfg);

/**
 * @brief Restores a specific version of a file to a destination path.
 * Uses a temporary file during restoration, verifies the SHA-256 checksum,
 * and atomically commits the file.
 * @param backup_dir Root backup directory.
 * @param rec Pointer to the VersionRecord being restored.
 * @param dest_full_path Final target destination path.
 * @param allow_overwrite If true, allows replacing existing file after confirmation.
 * @return 0 on success, -1 on failure.
 */
int recovery_restore_file(const char *backup_dir, const VersionRecord *rec, const char *dest_full_path, bool allow_overwrite);

/**
 * @brief Lists all available versions for a user-specified file.
 * @param cfg Pointer to application configuration.
 */
void recovery_list_file_versions_interactive(const AppConfig *cfg);

#endif /* RECOVERY_H */
