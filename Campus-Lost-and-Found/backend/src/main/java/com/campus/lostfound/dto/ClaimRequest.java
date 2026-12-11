package com.campus.lostfound.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ClaimRequest {

    @NotBlank(message = "Proof of ownership description is required")
    @Size(min = 10, max = 2000, message = "Proof description must be between 10 and 2000 characters")
    private String proofDescription;

    private String verificationDetails;

    public ClaimRequest() {
    }

    public ClaimRequest(String proofDescription, String verificationDetails) {
        this.proofDescription = proofDescription;
        this.verificationDetails = verificationDetails;
    }

    public String getProofDescription() {
        return proofDescription;
    }

    public void setProofDescription(String proofDescription) {
        this.proofDescription = proofDescription;
    }

    public String getVerificationDetails() {
        return verificationDetails;
    }

    public void setVerificationDetails(String verificationDetails) {
        this.verificationDetails = verificationDetails;
    }
}
