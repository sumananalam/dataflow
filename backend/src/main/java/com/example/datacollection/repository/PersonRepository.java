package com.example.datacollection.repository;

import com.example.datacollection.model.Person;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PersonRepository extends JpaRepository<Person, Long> {
    // Spring Data JPA automatically provides CRUD methods like save, findAll, findById
}
