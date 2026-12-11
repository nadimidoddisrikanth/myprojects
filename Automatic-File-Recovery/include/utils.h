#ifndef UTILS_H
#define UTILS_H

#include <stddef.h>
#include <stdint.h>
#include <stdbool.h>

#define MAX_PATH_LEN 1024
#define MAX_TIME_STR 32
#define MAX_LINE_LEN 2048

/**
 * @brief Reads a line of text securely from standard input, stripping trailing newlines.
 * Clears remaining input buffer if user enters more characters than max_len - 1.
 * @param buffer Output buffer.
 * @param max_len Capacity of the output buffer.
 * @return Number of characters read, or -1 on EOF/error.
 */
int read_line_bounded(char *buffer, size_t max_len);

/**
 * @brief Strips leading and trailing whitespace from a string in-place.
 * @param str The string to trim.
 * @return Pointer to the trimmed string.
 */
char *str_trim(char *str);

/**
 * @brief Safe string copy that always ensures null-termination.
 * @param dest Destination buffer.
 * @param src Source string.
 * @param dest_size Total capacity of dest.
 */
void str_copy_safe(char *dest, const char *src, size_t dest_size);

/**
 * @brief Gets the current local system timestamp formatted as "YYYY-MM-DD HH:MM:SS".
 * @param buffer Output buffer (should be at least 32 bytes).
 * @param buffer_size Size of the output buffer.
 */
void get_current_timestamp(char *buffer, size_t buffer_size);

/**
 * @brief Formats a byte size into a human-readable string (e.g., "1.25 KB", "3.40 MB").
 * @param bytes Number of bytes.
 * @param buffer Output buffer.
 * @param buffer_size Size of the output buffer.
 */
void format_file_size(uint64_t bytes, char *buffer, size_t buffer_size);

/**
 * @brief Sleep for a given number of milliseconds.
 * @param milliseconds Time to sleep in ms.
 */
void sleep_ms(unsigned int milliseconds);

/**
 * @brief Pauses console execution and waits for the user to press Enter.
 */
void press_enter_to_continue(void);

/**
 * @brief Clears standard input buffer up to the next newline.
 */
void clear_stdin_buffer(void);

/**
 * @brief Checks if a key was pressed in the console without blocking (Windows conio).
 * @return True if a key is waiting in buffer.
 */
bool check_keyboard_hit(void);

/**
 * @brief Reads a single character from the console without echoing.
 * @return Character read.
 */
int get_keypress(void);

#endif /* UTILS_H */
