package com.campus.lostfound.dto;

public class DashboardStatsResponse {
    private long totalReports;
    private long lostItems;
    private long foundItems;
    private long potentialMatches;
    private long resolvedItems;
    private long unreadNotifications;
    private long pendingClaims;

    public DashboardStatsResponse() {
    }

    public DashboardStatsResponse(long totalReports, long lostItems, long foundItems, long potentialMatches, long resolvedItems, long unreadNotifications, long pendingClaims) {
        this.totalReports = totalReports;
        this.lostItems = lostItems;
        this.foundItems = foundItems;
        this.potentialMatches = potentialMatches;
        this.resolvedItems = resolvedItems;
        this.unreadNotifications = unreadNotifications;
        this.pendingClaims = pendingClaims;
    }

    public long getTotalReports() {
        return totalReports;
    }

    public void setTotalReports(long totalReports) {
        this.totalReports = totalReports;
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

    public long getPotentialMatches() {
        return potentialMatches;
    }

    public void setPotentialMatches(long potentialMatches) {
        this.potentialMatches = potentialMatches;
    }

    public long getResolvedItems() {
        return resolvedItems;
    }

    public void setResolvedItems(long resolvedItems) {
        this.resolvedItems = resolvedItems;
    }

    public long getUnreadNotifications() {
        return unreadNotifications;
    }

    public void setUnreadNotifications(long unreadNotifications) {
        this.unreadNotifications = unreadNotifications;
    }

    public long getPendingClaims() {
        return pendingClaims;
    }

    public void setPendingClaims(long pendingClaims) {
        this.pendingClaims = pendingClaims;
    }
}
