# ==============================================================================
# Makefile: Automatic File Backup and Recovery System Using C
# Target Environment: Windows 10/11 with MinGW-w64 GCC
# ==============================================================================

CC = gcc
CFLAGS = -Wall -Wextra -std=c11 -O2 -Iinclude
LDFLAGS = 

TARGET = backup_system.exe

SRCDIR = src
INCDIR = include
BUILDDIR = build

SOURCES = $(wildcard $(SRCDIR)/*.c)
OBJECTS = $(patsubst $(SRCDIR)/%.c, $(BUILDDIR)/%.o, $(SOURCES))

# Default target
all: $(TARGET)

$(TARGET): $(OBJECTS)
	@echo [LINK] Linking executable $@...
	$(CC) $(OBJECTS) -o $(TARGET) $(LDFLAGS)
	@echo [SUCCESS] Build complete: $(TARGET)

# Compile C source files into object files
$(BUILDDIR)/%.o: $(SRCDIR)/%.c
	@if not exist $(BUILDDIR) mkdir $(BUILDDIR)
	@echo [CC] Compiling $<...
	$(CC) $(CFLAGS) -c $< -o $@

# Run the program
run: $(TARGET)
	@echo [RUN] Launching $(TARGET)...
	./$(TARGET)

# Clean build artifacts
clean:
	@echo [CLEAN] Removing object files and executable...
	@if exist $(BUILDDIR) rmdir /s /q $(BUILDDIR)
	@if exist $(TARGET) del /f /q $(TARGET)
	@echo [CLEAN] Clean completed.

.PHONY: all run clean
