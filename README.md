# 🌾 GrainLedger — Software Design & UML Diagrams

**A Grain Business Management System | Software Engineering Project**

GrainLedger is a software engineering project focused on organizing and managing the daily operations of a grain-trading business. The system is designed to help business owners maintain customer records, manage grain information and rates, record financial and grain transactions, monitor inventory, and review customer ledgers through a structured digital platform.

This repository contains the **colored, editable Draw.io diagrams** developed for the analysis and design of GrainLedger. The diagrams are based on the project’s Software Requirements Specification (SRS) and the supplied website source code.

---

## 📌 Project Overview

Traditional grain businesses often rely on handwritten registers to maintain customer accounts, transaction details, grain rates, and outstanding balances. Managing these records manually can make it difficult to retrieve historical information and maintain consistent records.

GrainLedger aims to provide a structured digital solution that supports:

- Customer record management
- Grain types and rate management
- Grain and cash transaction recording
- Customer ledger and balance tracking
- Inventory monitoring
- Transaction correction through controlled reversals
- Daily business summaries and audit records

The primary focus is to provide a simple and understandable system suitable for everyday grain-business operations.

## 🎯 Repository Purpose

This repository documents the system's software design through visual models. It includes UML diagrams, a Data Flow Diagram (DFD), and supporting design documentation.

All diagrams are provided in **Draw.io (`.drawio`) format**, allowing them to be opened, edited, and exported whenever required.

## 📂 Repository Contents

| # | Diagram | Description |
|---|---|---|
| 01 | Baseline Use Case Diagram | Presents the main system functionalities and external actors. |
| 02 | Detailed UML Use Case Diagram | Explains detailed use cases, relationships, and supporting interactions. |
| 03 | Context-Level DFD | Shows the system boundary and its interaction with external entities. |
| 04 | CRC Cards | Describes the responsibilities and collaborators of important classes. |
| 05 | Domain Model | Represents the key business concepts and their relationships. |
| 06 | Design Class Diagram | Presents classes, attributes, methods, and design relationships. |
| 07 | Activity Diagram — Record Transaction | Illustrates the workflow for recording a transaction. |
| 08 | Activity Diagram — Rate Update & Correction | Illustrates rate updates and controlled transaction correction workflows. |
| 09 | State Lifecycle Diagram | Models important customer, transaction, and grain lifecycle states. |
| 10 | Package Diagram | Shows the logical organization of the system into packages. |
| 11 | Deployment Diagram | Represents the system's deployment architecture. |

## 🛠️ Tools & Technologies

### Diagram Design
- **Draw.io (diagrams.net):** Creating and editing software design diagrams.
- **UML:** Modeling the system's structure, behavior, and interactions.
- **DFD:** Representing the system's data flow and external interactions.

### Website Technology Stack

The supplied website source identifies the following technologies:

- React 19
- TypeScript
- TanStack Start
- TanStack Router
- TanStack Query
- Supabase / Lovable Cloud
- PostgreSQL

## 🏗️ System Design Highlights

The diagrams represent different perspectives of the GrainLedger system:

- **Functional Perspective:** Use Case diagrams describe the goals and interactions of the system.
- **Data Perspective:** The DFD and Domain Model represent information flow and business entities.
- **Structural Perspective:** CRC Cards and the Class Diagram describe responsibilities and relationships.
- **Behavioral Perspective:** Activity and State diagrams represent workflows and lifecycle changes.
- **Architectural Perspective:** Package and Deployment diagrams describe logical organization and deployment structure.

## 📝 Important Modeling Notes

The diagrams use both the SRS and the supplied website implementation as reference material. These sources describe different levels of the project:

1. **SRS-based design:** Some conceptual elements, such as `RateHistory`, `GrainTransaction`, and `CashTransaction`, represent the requirements and proposed domain/design model.
2. **Current website implementation:** The supplied website uses a shared `transactions` database table with a transaction `kind` field. Customer ledger balances and inventory are derived from transaction records.
3. **Access control:** The current implementation defines the `owner` application role. Additional staff permissions require confirmation.
4. **Transaction integrity:** Posted transactions are not directly edited or deleted. Corrections are represented through linked reversal records.
5. **Deployment:** The deployment diagram represents the logical deployment view; unspecified hosting and infrastructure details should not be interpreted as confirmed production configuration.

These distinctions help keep the conceptual design separate from the database structures and features currently present in the website source.

## 🚀 How to Open the Diagrams

You can view and edit the diagrams using Draw.io:

1. Open [diagrams.net](https://app.diagrams.net/).
2. Select **Device** as the storage location.
3. Choose **File → Open From → Device**.
4. Select any `.drawio` file from this repository.
5. Edit the diagram or export it as PNG, SVG, or PDF.

The diagrams can also be viewed directly through compatible Draw.io integrations.

## 📁 File Format

All diagrams are provided in editable XML-based `.drawio` format.

This allows contributors to:
- Modify diagram elements and relationships.
- Update labels and descriptions.
- Change colors, shapes, and layouts.
- Export high-quality images for reports and documentation.

## 👩‍💻 Project Team

**Software Engineering Students**

- **Sidra Noureen** — 25F-3020
- **Tuba Fatima** — 25F-3058

**Institution:** FAST National University of Computer and Emerging Sciences  
**Campus:** Chiniot-Faisalabad  
**Program:** BS Software Engineering

## 📚 Documentation Reference

The diagrams were prepared with reference to:

- GrainLedger Software Requirements Specification (SRS), Version 1.4
- Supplied GrainLedger website source code
- Software Engineering analysis and design concepts
- UML and Data Flow Diagram modeling conventions

## 📄 License

This repository is maintained for academic and educational purposes as part of a Software Engineering project. No separate open-source license is specified.

---

<p align="center">
  **GrainLedger — Bringing Structure to Grain Business Management.**
</p>
