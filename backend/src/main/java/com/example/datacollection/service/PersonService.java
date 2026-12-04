package com.example.datacollection.service;

import com.example.datacollection.model.Person;
import com.example.datacollection.repository.PersonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.List;
import java.util.Optional;

@Service
public class PersonService {

    @Autowired
    private PersonRepository personRepository;

    public List<Person> getAllPeople() {
        return personRepository.findAll();
    }

    public Optional<Person> getPersonById(Long id) {
        return personRepository.findById(id);
    }

    public Person savePerson(Person person) {
        return personRepository.save(person);
    }

    public String generateCsv() {
        List<Person> people = personRepository.findAll();
        StringWriter stringWriter = new StringWriter();
        try (PrintWriter writer = new PrintWriter(stringWriter)) {
            // Write CSV Headers
            writer.println("ID,Name,Age,Sex,Email,Phone,Created At");

            // Write CSV Rows
            for (Person p : people) {
                writer.printf("%d,\"%s\",%d,\"%s\",\"%s\",\"%s\",\"%s\"%n",
                        p.getId(),
                        escapeCsv(p.getName()),
                        p.getAge(),
                        escapeCsv(p.getSex()),
                        escapeCsv(p.getEmail()),
                        escapeCsv(p.getPhone()),
                        p.getCreatedAt() != null ? p.getCreatedAt().toString() : ""
                );
            }
        }
        return stringWriter.toString();
    }

    private String escapeCsv(String value) {
        if (value == null) {
            return "";
        }
        return value.replace("\"", "\"\"");
    }
}
