package com.campus.lostfound.dto;

public class AdminStatsResponse {
    private long totalUsers;
    private long studentCount;
    private long staffCount;
    private long adminCount;
    private long totalItems;
    private long lostItems;
    private long foundItems;
    private long activeItems;
    private long resolvedItems;
    private long pendingModerationCount;
    private long totalMatches;
    private long acceptedMatches;
    private long pendingClaims;

    public AdminStatsResponse() {
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getStudentCount() {
        return studentCount;
    }

    public void setStudentCount(long studentCount) {
        this.studentCount = studentCount;
    }

    public long getStaffCount() {
        return staffCount;
    }

    public void setStaffCount(long staffCount) {
        this.staffCount = staffCount;
    }

    public long getAdminCount() {
        return adminCount;
    }

    public void setAdminCount(long adminCount) {
        this.adminCount = adminCount;
    }

    public long getTotalItems() {
        return totalItems;
    }

    public void setTotalItems(long totalItems) {
        this.totalItems = totalItems;
    }

    public long getLostItems() {
        return lostItems;
    }

    public void setLostItems(long lostItems) {
        this.lostItems = lostItems;
    }

    public long getFoundItems() {
        return foundItems;
    }

    public void setFoundItems(long foundItems) {
        this.foundItems = foundItems;
    }

    public long getActiveItems() {
        return activeItems;
    }

    public void setActiveItems(long activeItems) {
        this.activeItems = activeItems;
    }

    public long getResolvedItems() {
        return resolvedItems;
    }

    public void setResolvedItems(long resolvedItems) {
        this.resolvedItems = resolvedItems;
    }

    public long getPendingModerationCount() {
        return pendingModerationCount;
    }

    public void setPendingModerationCount(long pendingModerationCount) {
        this.pendingModerationCount = pendingModerationCount;
    }

    public long getTotalMatches() {
        return totalMatches;
    }

    public void setTotalMatches(long totalMatches) {
        this.totalMatches = totalMatches;
    }

    public long getAcceptedMatches() {
        return acceptedMatches;
    }

    public void setAcceptedMatches(long acceptedMatches) {
        this.acceptedMatches = acceptedMatches;
    }

    public long getPendingClaims() {
        return pendingClaims;
    }

    public void setPendingClaims(long pendingClaims) {
        this.pendingClaims = pendingClaims;
    }
}
