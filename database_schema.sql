-- MySQL dump 10.13  Distrib 8.4.13, for Linux (x86_64)
--
-- Host: localhost    Database: kognosint_db
-- ------------------------------------------------------
-- Server version	8.4.13-0ubuntu0.26.04.2

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `a_record`
--

DROP TABLE IF EXISTS `a_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `a_record` (
  `a_record_id` int NOT NULL AUTO_INCREMENT,
  `ipv4_address` varchar(45) DEFAULT NULL,
  `ttl` varchar(45) DEFAULT NULL,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`a_record_id`),
  KEY `a_record_report_id_idx` (`report_id`),
  CONSTRAINT `a_record_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=122 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `aaaa_record`
--

DROP TABLE IF EXISTS `aaaa_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `aaaa_record` (
  `aaaa_record_id` int NOT NULL AUTO_INCREMENT,
  `ipv6_address` varchar(45) DEFAULT NULL,
  `ttl` varchar(45) DEFAULT NULL,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`aaaa_record_id`),
  KEY `aaaa_record_report_id_idx` (`report_id`),
  CONSTRAINT `aaaa_record_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=70 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `cname_record`
--

DROP TABLE IF EXISTS `cname_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cname_record` (
  `cname_record_id` int NOT NULL AUTO_INCREMENT,
  `hostname` varchar(255) DEFAULT NULL,
  `canonical_name` varchar(255) DEFAULT NULL,
  `ttl` int DEFAULT NULL,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`cname_record_id`),
  KEY `cname_record_report_id_idx` (`report_id`),
  CONSTRAINT `cname_record_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `dkim_record`
--

DROP TABLE IF EXISTS `dkim_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dkim_record` (
  `dkim_record_id` int NOT NULL AUTO_INCREMENT,
  `record` mediumtext,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`dkim_record_id`),
  KEY `dkim_record_report_id_idx` (`report_id`),
  CONSTRAINT `dkim_record_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=886 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `dmarc_record`
--

DROP TABLE IF EXISTS `dmarc_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `dmarc_record` (
  `dmarc_record_id` int NOT NULL AUTO_INCREMENT,
  `record` mediumtext,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`dmarc_record_id`),
  KEY `dmarc_record_report_id` (`report_id`),
  CONSTRAINT `dmarc_record_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=74 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `domain_information`
--

DROP TABLE IF EXISTS `domain_information`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `domain_information` (
  `domain_information_id` int NOT NULL AUTO_INCREMENT,
  `registration_date` varchar(45) DEFAULT NULL,
  `expiration_date` varchar(45) DEFAULT NULL,
  `website_name` varchar(45) DEFAULT NULL,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`domain_information_id`),
  KEY `domain_information_report_id_idx` (`report_id`),
  CONSTRAINT `domain_information_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=110 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `domain_information_domain_status`
--

DROP TABLE IF EXISTS `domain_information_domain_status`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `domain_information_domain_status` (
  `domain_information_domain_status_id` int NOT NULL AUTO_INCREMENT,
  `domain_information_id` int DEFAULT NULL,
  `domain_status_id` int DEFAULT NULL,
  PRIMARY KEY (`domain_information_domain_status_id`),
  KEY `domain_information_domain_status_domain_information_id_idx` (`domain_information_id`),
  KEY `domain_information_domain_status_domain_status_id_idx` (`domain_status_id`),
  CONSTRAINT `domain_information_domain_status_domain_information_id` FOREIGN KEY (`domain_information_id`) REFERENCES `domain_information` (`domain_information_id`) ON DELETE CASCADE,
  CONSTRAINT `domain_information_domain_status_domain_status_id` FOREIGN KEY (`domain_status_id`) REFERENCES `domain_status` (`domain_status_id`)
) ENGINE=InnoDB AUTO_INCREMENT=325 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `domain_status`
--

DROP TABLE IF EXISTS `domain_status`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `domain_status` (
  `domain_status_id` int NOT NULL AUTO_INCREMENT,
  `status_code` varchar(90) DEFAULT NULL,
  PRIMARY KEY (`domain_status_id`),
  UNIQUE KEY `status_code_UNIQUE` (`status_code`)
) ENGINE=InnoDB AUTO_INCREMENT=159 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `latency`
--

DROP TABLE IF EXISTS `latency`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `latency` (
  `latency_id` int NOT NULL AUTO_INCREMENT,
  `average_ping` double DEFAULT NULL,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`latency_id`),
  KEY `latency_report_id_idx` (`report_id`),
  CONSTRAINT `latency_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=67 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `mx_record`
--

DROP TABLE IF EXISTS `mx_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mx_record` (
  `mx_record_id` int NOT NULL AUTO_INCREMENT,
  `priority` int DEFAULT NULL,
  `ttl` int DEFAULT NULL,
  `mail_server` varchar(90) DEFAULT NULL,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`mx_record_id`),
  KEY `mx_record_report_id_idx` (`report_id`),
  CONSTRAINT `mx_record_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=104 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `name_server`
--

DROP TABLE IF EXISTS `name_server`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `name_server` (
  `name_server_id` int NOT NULL AUTO_INCREMENT,
  `server` varchar(90) DEFAULT NULL,
  `domain_information_id` int DEFAULT NULL,
  PRIMARY KEY (`name_server_id`),
  KEY `name_server_domain_information_id_idx` (`domain_information_id`),
  CONSTRAINT `name_server_domain_information_id` FOREIGN KEY (`domain_information_id`) REFERENCES `domain_information` (`domain_information_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=219 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `ns_record`
--

DROP TABLE IF EXISTS `ns_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ns_record` (
  `ns_record_id` int NOT NULL AUTO_INCREMENT,
  `server` varchar(90) DEFAULT NULL,
  `tts` int DEFAULT NULL,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`ns_record_id`),
  KEY `ns_record_report_id_idx` (`report_id`),
  CONSTRAINT `ns_record_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=293 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `token_hash` char(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `expires_at` bigint unsigned NOT NULL,
  PRIMARY KEY (`token_hash`),
  KEY `idx_password_reset_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `registrar_information`
--

DROP TABLE IF EXISTS `registrar_information`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `registrar_information` (
  `registrar_information_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(90) DEFAULT NULL,
  `iana_id` int DEFAULT NULL,
  `abuse_email` varchar(254) DEFAULT NULL,
  `abuse_phone` varchar(20) DEFAULT NULL,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`registrar_information_id`),
  KEY `registrar_information_report_id_idx` (`report_id`),
  CONSTRAINT `registrar_information_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=91 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `report`
--

DROP TABLE IF EXISTS `report`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `report` (
  `report_id` int NOT NULL AUTO_INCREMENT,
  `date_time_created` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `user_id` int NOT NULL,
  PRIMARY KEY (`report_id`),
  KEY `report_user_id_idx` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=113 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `session`
--

DROP TABLE IF EXISTS `session`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `session` (
  `session_id` varchar(255) NOT NULL,
  `timestamp` bigint NOT NULL,
  `duration` smallint NOT NULL,
  `actions` json NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`session_id`),
  KEY `session_user_id_idx` (`user_id`),
  CONSTRAINT `session_user_id` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `spf_record`
--

DROP TABLE IF EXISTS `spf_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `spf_record` (
  `spf_record_id` int NOT NULL AUTO_INCREMENT,
  `record` mediumtext,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`spf_record_id`),
  KEY `spf_record_report_id_idx` (`report_id`),
  CONSTRAINT `spf_record_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=93 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `ssl_certificate`
--

DROP TABLE IF EXISTS `ssl_certificate`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ssl_certificate` (
  `ssl_certificate_id` int NOT NULL AUTO_INCREMENT,
  `serial_hex` varchar(90) DEFAULT NULL,
  `match` varchar(90) DEFAULT NULL,
  `id` varchar(90) DEFAULT NULL,
  `not_after` datetime DEFAULT NULL,
  `not_before` datetime DEFAULT NULL,
  `key_algorithm` varchar(45) DEFAULT NULL,
  `issuer` varchar(45) DEFAULT NULL,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`ssl_certificate_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3530 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `subdomain`
--

DROP TABLE IF EXISTS `subdomain`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `subdomain` (
  `subdomain_id` int NOT NULL AUTO_INCREMENT,
  `domain` varchar(255) DEFAULT NULL,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`subdomain_id`),
  KEY `subdomain_report_id_idx` (`report_id`),
  CONSTRAINT `subdomain_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=140724 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `txt_record`
--

DROP TABLE IF EXISTS `txt_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `txt_record` (
  `txt_record_id` int NOT NULL AUTO_INCREMENT,
  `record` mediumtext,
  `report_id` int DEFAULT NULL,
  PRIMARY KEY (`txt_record_id`),
  KEY `txt_record_report_id_idx` (`report_id`),
  CONSTRAINT `txt_record_report_id` FOREIGN KEY (`report_id`) REFERENCES `report` (`report_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=671 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(100) DEFAULT NULL,
  `last_name` varchar(100) DEFAULT NULL,
  `email` varchar(254) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT NULL,
  `verification_code` varchar(45) DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email_UNIQUE` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=80 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-04  2:25:57
