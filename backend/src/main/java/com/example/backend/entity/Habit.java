package com.example.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;

@Entity
@Table(name = "habits")
public class Habit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private String frequency;

    @Column(name = "completed_on")
    private LocalDate completedOn;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    protected Habit() {
    }

    public Habit(String name, String category, String frequency, AppUser user) {
        this.name = name;
        this.category = category;
        this.frequency = frequency;
        this.user = user;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getCategory() {
        return category;
    }

    public String getFrequency() {
        return frequency;
    }

    public boolean isCompleted() {
        if (completedOn == null) {
            return false;
        }
        LocalDate today = LocalDate.now();
        if ("Weekly".equalsIgnoreCase(frequency)) {
            LocalDate startOfWeek = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            return !completedOn.isBefore(startOfWeek);
        }
        return completedOn.equals(today);
    }

    public void setCompleted(boolean completed) {
        this.completedOn = completed ? LocalDate.now() : null;
    }
}
