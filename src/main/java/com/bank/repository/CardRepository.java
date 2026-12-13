
package com.bank.repository;

import com.bank.model.Card;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CardRepository extends JpaRepository<Card, Long> {

    List<Card> findByAccount_IdOrderByCreatedAtDesc(Long accountId);
}
