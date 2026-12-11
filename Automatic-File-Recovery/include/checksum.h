#ifndef CHECKSUM_H
#define CHECKSUM_H

#include <stddef.h>
#include <stdint.h>
#include <stdbool.h>

#define SHA256_HEX_LEN 64
#define SHA256_BUFFER_SIZE (64 * 1024) // 64 KB streaming buffer

typedef struct {
    uint8_t data[64];
    uint32_t datalen;
    uint64_t bitlen;
    uint32_t state[8];
} SHA256_Context;

/**
 * @brief Initialize a SHA-256 hashing context.
 * @param ctx Pointer to the context structure.
 */
void sha256_init(SHA256_Context *ctx);

/**
 * @brief Stream additional data bytes into the SHA-256 context.
 * @param ctx Pointer to the context structure.
 * @param data Data buffer to hash.
 * @param len Length of the data buffer in bytes.
 */
void sha256_update(SHA256_Context *ctx, const uint8_t *data, size_t len);

/**
 * @brief Finalize the hash and output the 32 raw digest bytes.
 * @param ctx Pointer to the context structure.
 * @param hash Output array for the 32 raw bytes.
 */
void sha256_final(SHA256_Context *ctx, uint8_t hash[32]);

/**
 * @brief Computes the SHA-256 checksum of an entire file using streaming chunks.
 * Does NOT load large files into memory at once. Uses a 64 KB read buffer.
 * @param filepath Full or relative path to the file.
 * @param hash_hex_output Output buffer of at least 65 bytes for the 64-char hex string + null terminator.
 * @return 0 on success, -1 on file open/read error.
 */
int calculate_file_checksum(const char *filepath, char *hash_hex_output);

/**
 * @brief Compare two hex checksum strings safely (case-insensitive).
 * @param hash1 First hex hash string.
 * @param hash2 Second hex hash string.
 * @return true if identical, false otherwise.
 */
bool compare_checksums(const char *hash1, const char *hash2);

#endif /* CHECKSUM_H */
