
package com.isp.platform.config;

import com.isp.platform.entity.User;
import com.isp.platform.enums.UserRole;
import com.isp.platform.repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminInitializer {

    @Bean
    public CommandLineRunner createAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {
            String adminEmail = "admin@servicehub.com";

            if (!userRepository.existsByEmail(adminEmail)) {

                User admin = new User();

                admin.setFullName("ServiceHub Administrator");
                admin.setEmail(adminEmail);
                admin.setPassword(
                    passwordEncoder.encode("ChangeThisAdmin@123")
                );
                admin.setRole(UserRole.ADMIN);
                admin.setEnabled(true);

                userRepository.save(admin);

                System.out.println(
                    "ServiceHub ADMIN account created successfully!"
                );
            }
        };
    }
}
