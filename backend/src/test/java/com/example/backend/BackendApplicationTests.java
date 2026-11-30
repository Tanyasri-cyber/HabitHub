package com.example.backend;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.backend.entity.AppUser;
import com.example.backend.entity.Habit;
import com.example.backend.repository.AppUserRepository;
import com.example.backend.repository.HabitRepository;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
class BackendApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AppUserRepository users;

    @Autowired
    private HabitRepository habits;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void signupStoresPasswordHashAndSessionOwnsPersistedHabits() throws Exception {
        String email = "test-" + UUID.randomUUID() + "@example.com";
        String password = "test-password-123";
        MvcResult signup = mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Test User","email":"%s","password":"%s"}
                                """.formatted(email, password)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andReturn();

        MockHttpSession session = (MockHttpSession) signup.getRequest().getSession(false);
        assertTrue(session != null);
        AppUser user = users.findByEmailIgnoreCase(email).orElseThrow();
        assertTrue(passwordEncoder.matches(password, user.getPasswordHash()));

        mockMvc.perform(get("/api/auth/me").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Test User"));

        mockMvc.perform(post("/api/habits")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Read for ten minutes","category":"Learning","frequency":"Daily"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completed").value(false));

        Habit habit = habits.findAllByUser_IdOrderByIdDesc(user.getId()).get(0);
        mockMvc.perform(patch("/api/habits/{id}/toggle", habit.getId()).session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completed").value(true));

        mockMvc.perform(get("/api/habits").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Read for ten minutes"));

        assertTrue(habits.findAllByUser_IdOrderByIdDesc(user.getId()).get(0).isCompleted());
        mockMvc.perform(get("/api/habits")).andExpect(status().isUnauthorized());
    }
}
