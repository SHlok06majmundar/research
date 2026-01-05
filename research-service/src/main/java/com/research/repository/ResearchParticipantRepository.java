package com.research.repository;

import com.research.entity.ResearchParticipant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResearchParticipantRepository extends JpaRepository<ResearchParticipant, Long> {

    List<ResearchParticipant> findByResearchProgramId(Long programId);

    List<ResearchParticipant> findByStatus(ResearchParticipant.ParticipantStatus status);

    Optional<ResearchParticipant> findByParticipantNumber(String participantNumber);

    @Query("SELECT p FROM ResearchParticipant p WHERE p.researchProgram.id = :programId AND " +
            "(p.firstName LIKE %:keyword% OR p.lastName LIKE %:keyword% OR p.email LIKE %:keyword%)")
    List<ResearchParticipant> searchByKeyword(@Param("programId") Long programId, @Param("keyword") String keyword);

    long countByResearchProgramId(Long programId);
}
