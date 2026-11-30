package com.example.backend.repository;

import com.example.backend.entity.Habit;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HabitRepository extends JpaRepository<Habit, Long> {
    List<Habit> findAllByUser_IdOrderByIdDesc(Long userId);

    Optional<Habit> findByIdAndUser_Id(Long id, Long userId);
}