
package com.isp.platform.domestichelp.controller;

import com.isp.platform.domestichelp.entity.DomesticUser;
import com.isp.platform.domestichelp.service.DomesticHelpService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/domestichelp")
@CrossOrigin(origins = {
        "http://localhost:5500",
        "http://127.0.0.1:5500"
})
public class DomesticHelpController {

    private final DomesticHelpService domesticHelpService;

    public DomesticHelpController(
            DomesticHelpService domesticHelpService) {

        this.domesticHelpService = domesticHelpService;
    }

    // ==========================================
    // DOMESTIC WORKER REGISTRATION
    // ==========================================

    @PostMapping(
            value = "/worker/register",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> registerWorker(

            @RequestParam("fullName") String fullName,
            @RequestParam("email") String email,
            @RequestParam("phone") String phone,
            @RequestParam("dateOfBirth") String dateOfBirth,
            @RequestParam("gender") String gender,

            @RequestParam("profilePhoto")
            MultipartFile profilePhoto,

            @RequestParam("experience") Integer experienceYears,
            @RequestParam("availability") String availability,
            @RequestParam("primaryService") String primaryService,

            @RequestParam(
                    value = "additionalSkills",
                    required = false
            )
            String additionalSkills,

            @RequestParam("address") String address,
            @RequestParam("city") String city,
            @RequestParam("state") String state,
            @RequestParam("pincode") String pincode,
            @RequestParam("password") String password) {

        try {

            LocalDate parsedDateOfBirth =
                    LocalDate.parse(dateOfBirth);

            DomesticUser worker =
                    domesticHelpService.registerWorker(
                            fullName,
                            email,
                            phone,
                            parsedDateOfBirth,
                            gender,
                            profilePhoto,
                            experienceYears,
                            availability,
                            primaryService,
                            additional