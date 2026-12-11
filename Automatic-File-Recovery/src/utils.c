#include "../include/utils.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>
#include <time.h>
#include <windows.h>
#include <conio.h>

void clear_stdin_buffer(void) {
    int c;
    while ((c = getchar()) != '\n' && c != EOF) {
        /* Discard extra characters until newline */
    }
}

int read_line_bounded(char *buffer, size_t max_len) {
    if (!buffer || max_len == 0) {
        return -1;
    }

    if (fgets(buffer, (int)max_len, stdin) == NULL) {
        buffer[0] = '\0';
        return -1;
    }

    size_t len = strlen(buffer);
    if (len > 0 && buffer[len - 1] == '\n') {
        buffer[len - 1] = '\0';
        len--;
        if (len > 0 && buffer[len - 1] == '\r') {
            buffer[len - 1] = '\0';
            len--;
        }
    } else if (len == max_len - 1) {
        /* Buffer was full, characters may remain in stdin */
        clear_stdin_buffer();
    }

    return (int)len;
}

char *str_trim(char *str) {
    if (!str) return NULL;

    /* Trim leading whitespace */
    while (isspace((unsigned char)*str)) {
        str++;
    }

    if (*str == '\0') {
        return str;
    }

    /* Trim trailing whitespace */
    char *end = str + strlen(str) - 1;
    while (end > str && isspace((unsigned char)*end)) {
        *end = '\0';
        end--;
    }

    return str;
}

void str_copy_safe(char *dest, const char *src, size_t dest_size) {
    if (!dest || dest_size == 0) return;
    if (!src) {
        dest[0] = '\0';
        return;
    }

    size_t i = 0;
    while (i + 1 < dest_size && src[i] != '\0') {
        dest[i] = src[i];
        i++;
    }
    dest[i] = '\0';
}

void get_current_timestamp(char *buffer, size_t buffer_size) {
    if (!buffer || buffer_size == 0) return;

    time_t now = time(NULL);
    struct tm *t = localtime(&now);
    if (t) {
        snprintf(buffer, buffer_size, "%04d-%02d-%02d %02d:%02d:%02d",
                 t->tm_year + 1900, t->tm_mon + 1, t->tm_mday,
                 t->tm_hour, t->tm_min, t->tm_sec);
    } else {
        snprintf(buffer, buffer_size, "1970-01-01 00:00:00");
    }
}

void format_file_size(uint64_t bytes, char *buffer, size_t buffer_size) {
    if (!buffer || buffer_size == 0) return;

    const char *units[] = {"B", "KB", "MB", "GB", "TB"};
    int unit_idx = 0;
    double size = (double)bytes;

    while (size >= 1024.0 && unit_idx < 4) {
        size /= 1024.0;
        unit_idx++;
    }

    if (unit_idx == 0) {
        snprintf(buffer, buffer_size, "%llu B", (unsigned long long)bytes);
    } else {
        snprintf(buffer, buffer_size, "%.2f %s", size, units[unit_idx]);
    }
}

void sleep_ms(unsigned int milliseconds) {
    Sleep((DWORD)milliseconds);
}

void press_enter_to_continue(void) {
    printf("\nPress [Enter] to continue...");
    fflush(stdout);
    char buf[16];
    read_line_bounded(buf, sizeof(buf));
}

bool check_keyboard_hit(void) {
    return (_kbhit() != 0);
}

int get_keypress(void) {
    if (_kbhit()) {
        return _getch();
    }
    return 0;
}
