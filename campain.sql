-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 11, 2026 at 08:46 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `campain`
--

-- --------------------------------------------------------

--
-- Table structure for table `campaign_days`
--

CREATE TABLE `campaign_days` (
  `id` int(11) NOT NULL,
  `campaign_id` varchar(40) NOT NULL,
  `month_id` int(11) NOT NULL,
  `day_number` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `campaign_months`
--

CREATE TABLE `campaign_months` (
  `id` int(11) NOT NULL,
  `campaign_id` varchar(40) NOT NULL,
  `month_number` int(2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `campains`
--

CREATE TABLE `campains` (
  `campaign_id` varchar(40) NOT NULL,
  `title` varchar(100) NOT NULL,
  `msg` varchar(500) NOT NULL,
  `date` datetime NOT NULL,
  `repeatt` varchar(10) NOT NULL,
  `filter_mo` varchar(100) NOT NULL,
  `filter_level` varchar(100) NOT NULL,
  `filter_j` varchar(100) NOT NULL,
  `filter_age` varchar(100) NOT NULL,
  `filter_SemesterTitle` varchar(100) NOT NULL,
  `last_sent_date` datetime DEFAULT NULL,
  `last_sent_jalali` varchar(10) DEFAULT NULL,
  `status` enum('active','inactive','completed') DEFAULT 'active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `message_logs`
--

CREATE TABLE `message_logs` (
  `id` int(11) NOT NULL,
  `campaign_id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL,
  `sent_date` datetime DEFAULT current_timestamp(),
  `students_count` int(11) DEFAULT 0,
  `status` enum('sent','failed') DEFAULT 'sent',
  `error_message` text DEFAULT NULL,
  `jalali_date` varchar(20) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_persian_ci;

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
  `StudentRegisterID` double NOT NULL,
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(100) NOT NULL,
  `CenterName` varchar(200) NOT NULL,
  `ClassroomTitle` varchar(200) NOT NULL,
  `Sex` varchar(5) NOT NULL,
  `rade_seni` varchar(50) NOT NULL,
  `SemesterTitle` varchar(200) NOT NULL,
  `Mobile` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `student_campain`
--

CREATE TABLE `student_campain` (
  `StudentRegisterID` varchar(50) NOT NULL,
  `CenterName` varchar(255) DEFAULT NULL,
  `ClassroomTitle` varchar(255) DEFAULT NULL,
  `Sex` varchar(255) DEFAULT NULL,
  `rade_seni` varchar(50) DEFAULT NULL,
  `SemesterTitle` varchar(255) DEFAULT NULL,
  `campaign_id` varchar(36) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `username` varchar(50) NOT NULL,
  `password` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`username`, `password`) VALUES
('admin', '1234');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `campaign_days`
--
ALTER TABLE `campaign_days`
  ADD PRIMARY KEY (`id`),
  ADD KEY `campaign_id` (`campaign_id`),
  ADD KEY `month_id` (`month_id`),
  ADD KEY `day_number` (`day_number`);

--
-- Indexes for table `campaign_months`
--
ALTER TABLE `campaign_months`
  ADD PRIMARY KEY (`id`),
  ADD KEY `campaign_id` (`campaign_id`),
  ADD KEY `month_number` (`month_number`);

--
-- Indexes for table `campains`
--
ALTER TABLE `campains`
  ADD PRIMARY KEY (`campaign_id`);

--
-- Indexes for table `message_logs`
--
ALTER TABLE `message_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_campaign` (`campaign_id`),
  ADD KEY `idx_date` (`sent_date`);

--
-- Indexes for table `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`StudentRegisterID`);

--
-- Indexes for table `student_campain`
--
ALTER TABLE `student_campain`
  ADD PRIMARY KEY (`StudentRegisterID`,`campaign_id`),
  ADD KEY `idx_campaign_id` (`campaign_id`),
  ADD KEY `idx_student_register` (`StudentRegisterID`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `campaign_days`
--
ALTER TABLE `campaign_days`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=307;

--
-- AUTO_INCREMENT for table `campaign_months`
--
ALTER TABLE `campaign_months`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=162;

--
-- AUTO_INCREMENT for table `message_logs`
--
ALTER TABLE `message_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `campaign_days`
--
ALTER TABLE `campaign_days`
  ADD CONSTRAINT `campaign_days_ibfk_1` FOREIGN KEY (`month_id`) REFERENCES `campaign_months` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `student_campain`
--
ALTER TABLE `student_campain`
  ADD CONSTRAINT `student_campain_ibfk_1` FOREIGN KEY (`campaign_id`) REFERENCES `campains` (`campaign_id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
