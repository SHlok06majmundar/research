package com.research.repository;

import com.research.entity.ResearchProgram;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ResearchProgramRepository extends JpaRepository<ResearchProgram, Long> {

    List<ResearchProgram> findByStatus(ResearchProgram.ProgramStatus status);

    List<ResearchProgram> findByCreatedBy(String createdBy);

    @Query("SELECT rp FROM ResearchProgram rp WHERE rp.title LIKE %:keyword% OR rp.description LIKE %:keyword%")
    List<ResearchProgram> searchByKeyword(@Param("keyword") String keyword);

    @Query("SELECT rp FROM ResearchProgram rp LEFT JOIN FETCH rp.participants WHERE rp.id = :id")
    ResearchProgram findByIdWithParticipants(@Param("id") Long id);
}
