package com.example.backend.controller;

import com.example.backend.entity.AppUser;
import com.example.backend.entity.Habit;
import com.example.backend.repository.AppUserRepository;
import com.example.backend.repository.HabitRepository;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/habits")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class HabitController {

    private final HabitRepository habits;
    private final AppUserRepository users;

    public HabitController(HabitRepository habits, AppUserRepository users) {
        this.habits = habits;
        this.users = users;
    }

    @GetMapping
    public List<HabitResponse> list(HttpServletRequest request) {
        Long userId = AuthController.getSessionUserId(request);
        return habits.findAllByUser_IdOrderByIdDesc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    @PostMapping
    public HabitResponse create(@RequestBody HabitRequest request, HttpServletRequest servletRequest) {
        if (request.name() == null || request.name().isBlank()
                || request.category() == null || request.category().isBlank()
                || request.frequency() == null || request.frequency().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Habit name, category, and frequency are required");
        }

        Long userId = AuthController.getSessionUserId(servletRequest);
        AppUser user = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in"));
        Habit habit = habits.save(new Habit(
                request.name().trim(),
                request.category().trim(),
                request.frequency().trim(),
                user));
        return toResponse(habit);
    }

    @PatchMapping("/{id}/toggle")
    public HabitResponse toggle(@PathVariable Long id, HttpServletRequest request) {
        Long userId = AuthController.getSessionUserId(request);
        Habit habit = findOwnedHabit(id, userId);
        habit.setCompleted(!habit.isCompleted());
        return toResponse(habits.save(habit));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, HttpServletRequest request) {
        Long userId = AuthController.getSessionUserId(request);
        habits.delete(findOwnedHabit(id, userId));
    }

    private Habit findOwnedHabit(Long id, Long userId) {
        return habits.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Habit not found"));
    }

    private HabitResponse toResponse(Habit habit) {
        return new HabitResponse(
                habit.getId(),
                habit.getName(),
                habit.getCategory(),
                habit.getFrequency(),
                habit.isCompleted());
    }

    public record HabitRequest(String name, String category, String frequency) {
    }

    public record HabitResponse(Long id, String name, String category, String frequency, boolean completed) {
    }
}
