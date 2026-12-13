package com.bank.controller;

import com.bank.model.Account;
import com.bank.model.Card;
import com.bank.model.User;
import com.bank.repository.AccountRepository;
import com.bank.repository.CardRepository;
import com.bank.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/cards")
public class CardController {

    private final CardRepository cardRepository;
    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final SecureRandom random = new SecureRandom();

    public CardController(
            CardRepository cardRepository,
            AccountRepository accountRepository,
            UserRepository userRepository) {
        this.cardRepository = cardRepository;
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
    }

    public record CardResponse(
            Long id,
            String maskedNumber,
            String cardholder,
            String status,
            LocalDateTime createdAt) {}

    @GetMapping("/my")
    @Transactional(readOnly = true)
    public List<CardResponse> getMyCards(Authentication authentication) {
        User user = getCurrentUser(authentication);
        Account account = getAccount(user);

        return cardRepository
                .findByAccount_IdOrderByCreatedAtDesc(account.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @PostMapping
    @Transactional
    public CardResponse createCard(Authentication authentication) {
        User user = getCurrentUser(authentication);
        Account account = getAccount(user);

        String lastFour = String.format(
                "%04d",
                random.nextInt(10000));

        String cardholder = (
                user.getFirstname() + " " + user.getLastname()
        ).trim();

        Card card = new Card(account, lastFour, cardholder);

        return toResponse(cardRepository.save(card));
    }

    private User getCurrentUser(Authentication authentication) {
        if (authentication == null
                || authentication.getName() == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Требуется авторизация");
        }

        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Пользователь не найден"));
    }

    private Account getAccount(User user) {
        Account account = accountRepository.findByOwner_Id(user.getId());

        if (account != null) {
            return account;
        }

        Account newAccount = new Account(
                null,
                user,
                BigDecimal.ZERO);

        return accountRepository.save(newAccount);
    }

    private CardResponse toResponse(Card card) {
        return new CardResponse(
                card.getId(),
                "**** **** **** " + card.getLastFour(),
                card.getCardholder(),
                card.getStatus(),
                card.getCreatedAt());
    }
}