SECTION 1   
\# Product Requirements Document (PRD)

Project Name:  
Prakruti

Version:  
1.0.0 (Draft)

Status:  
In Development

Prepared By:  
Shreevatsa K  
(OpenAI CTO Assistant)

Document Type:  
Engineering Product Requirements Document

Purpose

This document defines the functional, technical and business  
requirements for the Prakruti MVP.

It acts as the primary source of truth for software development.

Every engineer, AI coding agent and contributor should reference this  
document before implementing features.

Related Documents

02\_Software\_Requirements\_Specification.md

03\_System\_Architecture.md

04\_Database\_Design.md

05\_API\_Specification.md

06\_AI\_Architecture.md

07\_UI\_UX\_Specification.md

08\_Development\_Roadmap.md

09\_Testing\_Strategy.md

10\_Deployment.md  
SECTION 2   
Executive Summary  

Prakruti is an AI-powered agricultural decision intelligence platform  
designed to assist Indian farmers in making profitable crop planning  
decisions before sowing.

Unlike existing advisory applications that primarily provide generic  
recommendations or sell agricultural inputs, Prakruti focuses on the  
highest-leverage decision in a cropping season:

"What should I grow this season?"

The platform combines multiple intelligence layers including:

• Soil suitability  
• Weather risk  
• Market intelligence  
• Government policy  
• Historical trends  
• Farmer profile  
• AI reasoning

to produce ranked crop recommendations together with transparent  
reasoning, projected profitability and risk assessment.

The MVP will initially use deterministic business logic combined with  
LLM reasoning while preserving an architecture capable of replacing  
these components with trained machine learning models in future  
versions.

The system is designed as a modular platform supporting future  
capabilities such as:

• Forward Contracting  
• Buyer Marketplace  
• Credit  
• Insurance  
• Disease Detection  
• Satellite Monitoring  
• Dealer Platform  
• Government Integrations

SECTION 3  
Problem Statement   
Small and marginal farmers make one of the most financially important  
decisions of every cropping season—crop selection—with limited access  
to personalised, data-driven advisory.

Current advisory channels are fragmented.

Farmers must independently interpret:

• Soil suitability  
• Rainfall expectations  
• Temperature  
• Irrigation constraints  
• Market prices  
• MSP announcements  
• Input costs  
• Local demand

No existing solution combines these signals into an explainable,  
personalised recommendation optimised for profitability.

Most existing platforms focus on:

• selling inputs  
• generic advisories  
• post-sowing guidance

rather than pre-sowing decision intelligence.

As a result,

farmers often choose crops based on:

• previous year's prices  
• neighbour behaviour  
• local habits  
• dealer influence

rather than evidence-based decision making.

Prakruti aims to transform this decision into a structured,  
AI-assisted workflow.

SECTION 4   
Product Vision   
Enable every farmer to make the most profitable and sustainable  
cropping decision using trusted AI.

Prakruti will evolve into an agricultural operating system capable of  
supporting the farmer throughout the complete crop lifecycle.

The long-term vision extends beyond advisory.

The platform will eventually integrate:

Decision Intelligence

↓

Crop Planning

↓

Forward Contracting

↓

Input Procurement

↓

Crop Monitoring

↓

Harvest Planning

↓

Buyer Matching

↓

Finance

↓

Insurance

↓

Farmer Analytics

SECTION 5  
Product Goals 

1\.  
Provide personalised crop recommendations.

2\.  
Increase farmer profitability.

3\.  
Reduce decision uncertainty.

4\.  
Improve transparency through explainable AI.

5\.  
Create a scalable AI platform capable of supporting future  
intelligence engines.

6\.  
Provide multilingual conversational assistance.

7\.  
Create the technical foundation for future marketplace and  
forward-contracting modules.

SECTION 6   
Success Metrics (MVP)   
Business KPIs

• Registered Farmers

• Active Users

• Recommendations Generated

• Recommendation Acceptance Rate

• AI Chat Sessions

• Recommendation Completion Rate

• User Retention

Product KPIs

• Average Recommendation Latency

• Weather API Availability

• Market Data Freshness

• AI Response Time

• Recommendation Explainability Score

Engineering KPIs

• API Uptime

• Crash-free Sessions

• Database Availability

• Error Rate

• Deployment Frequency

\# 7\. User Personas

\#\# 7.1 Primary Persona — Farmer

\#\#\# Overview

The Farmer is the primary user of the Prakruti platform.

The platform is designed around helping the farmer make one critical  
decision before every cropping season:

\> Which crop should I cultivate this season to maximize profitability  
\> while minimizing risk?

\---

\#\#\# Goals

• Maximize seasonal profit

• Reduce crop failure risk

• Understand why a crop is recommended

• Receive localized recommendations

• Understand expected market conditions

• Access weather insights

• Communicate naturally in their preferred language

\---

\#\#\# Pain Points

• Lack of personalized agricultural advisory

• Dependence on local opinions and dealers

• Uncertainty regarding weather

• Volatile market prices

• Difficulty predicting future profitability

• Limited access to agricultural experts

\---

\#\#\# Technical Literacy

Expected to vary from low to moderate.

The application must therefore support:

• Simple navigation

• Minimal typing

• Voice interaction

• Local language support

• Large touch targets

• Visual explanations

\---

\#\#\# Devices

Primary Device

Android Smartphone

Secondary

Low-cost tablets

Future

Web dashboard

\---

\#\#\# Success Criteria

The farmer should be able to complete the entire recommendation process  
within five minutes.

The recommendation should be understandable without requiring  
agricultural expertise.

\---

\#\# 7.2 Dealer

Purpose

Agricultural dealers interact with farmers and may eventually provide  
inventory, advisory services, and marketplace integration.

Initial MVP functionality is intentionally limited.

Future capabilities include:

• Inventory

• Farmer management

• Product recommendations

• Buyer coordination

\---

\#\# 7.3 Administrator

Responsible for operating the platform.

Responsibilities include:

• User verification

• Dealer verification

• Dataset management

• Recommendation monitoring

• AI monitoring

• API monitoring

• Support

• Analytics

\---

\#\# 7.4 Future Personas

Agronomist

Buyer

Government Agencies

Insurance Provider

NBFC

LSP

Researchers

8\. User Stories   
\# 8\. User Stories

\#\# Farmer

\#\#\# Registration

As a farmer,

I want to create an account quickly

so that I can begin using Prakruti.

Acceptance Criteria

✓ Registration completed in under 2 minutes

✓ Mobile verification successful

✓ Preferred language saved

\---

\#\#\# Farm Creation

As a farmer,

I want to register my farm

so recommendations are personalized.

Acceptance Criteria

✓ Farm stored successfully

✓ Multiple farms supported

✓ Farm editable

\---

\#\#\# Crop Recommendation

As a farmer,

I want personalized crop recommendations

so I know what to cultivate.

Acceptance Criteria

✓ Top recommendations displayed

✓ Profit estimate shown

✓ Weather risk displayed

✓ Explanation provided

\---

\#\#\# Recommendation Details

As a farmer,

I want to understand WHY the AI recommended a crop.

Acceptance Criteria

✓ Soil suitability explained

✓ Weather suitability explained

✓ Market reasoning explained

✓ Risks explained

✓ Alternatives displayed

\---

\#\#\# AI Chat

As a farmer,

I want to ask follow-up questions.

Acceptance Criteria

✓ Natural conversation

✓ Context retained

✓ Local language support

\---

\#\#\# Weather

As a farmer,

I want localized weather forecasts.

Acceptance Criteria

✓ Daily forecast

✓ Weekly forecast

✓ Alerts

\---

\#\#\# Market Prices

As a farmer,

I want current and historical mandi prices.

Acceptance Criteria

✓ Nearby mandis

✓ Historical trend

✓ Last updated timestamp

\---

\#\#\# Forward Contract Interest (MVP)

As a farmer,

I want to express interest in securing a future buyer for my crop.

Acceptance Criteria

✓ Interest request submitted

✓ Status visible

✓ Admin notified

✓ No financial commitment created

\---

\#\#\# Profile

As a farmer,

I want to manage my information.

Acceptance Criteria

✓ Edit profile

✓ Edit farms

✓ Language

✓ Notification preferences

# **9\. End-to-End User Journey**

This is one of the most important sections because every screen and API maps back to it.

\# Farmer Journey

Open App

↓

Language Selection

↓

Authentication

↓

Create Profile

↓

Register Farm

↓

Enter Farm Details

• District

• Taluk

• Village

• Farm Size

• Irrigation

• Soil Type

↓

Home Dashboard

↓

Generate Recommendation

↓

AI Processing

↓

Recommendation Results

↓

Recommendation Details

↓

Chat with AI

↓

Save Recommendation

↓

(Optional)

Request Forward Contract

↓

Dashboard Updates

↓

Notifications

↓

Season Monitoring

↓

Harvest Planning

↓

Feedback

# **10\. Functional Requirements (Beginning)**

Now we stop writing fluffy product descriptions.

Everything becomes engineering requirements.

FR-001

Title

User Authentication

Priority

Critical

Description

Users shall authenticate using mobile OTP.

Business Rules

One account per mobile number.

Multiple farms allowed.

Acceptance Criteria

OTP expires after 5 minutes.

Invalid OTP handled.

Maximum retry attempts enforced.

\---

FR-002

Title

Farm Registration

Priority

Critical

Description

Users shall create one or more farms.

Required Fields

Farm Name

District

Taluk

Village

Area

Area Unit

Soil Type

Water Source

Irrigation

Latitude (optional)

Longitude (optional)

Validation Rules

Area \> 0

District mandatory

Taluk mandatory

Farm Name unique per user

Acceptance Criteria

Farm stored.

Farm editable.

Farm deletable.

Recommendation engine receives farm ID.

\---

FR-003

Title

Recommendation Engine

Priority

Critical

Inputs

Farm

Weather

Market

User

Historical Data

Government Policies

Outputs

Top 3 Crops

Profit Estimate

Weather Risk

Confidence

Alternative Crops

Business Rules

Every recommendation must include an explanation.

Every recommendation must display confidence.

Every recommendation must provide alternatives.

Recommendations must be reproducible.

Acceptance Criteria

Response \< 10 seconds.

No duplicate crops.

Incomplete data handled gracefully.

11\. System Overview 

\# 11\. System Overview

\#\# 11.1 Objective

Prakruti is a modular AI-powered agricultural decision intelligence  
platform that assists farmers throughout the crop planning lifecycle.

The platform integrates structured agricultural datasets,  
government data sources, weather intelligence,  
market intelligence,  
farmer-specific information,  
and conversational AI  
to produce explainable recommendations.

The architecture is designed around independent services so that  
individual components may evolve without impacting the overall system.

\---

\#\# 11.2 High-Level Architecture

                    User  
                     │  
                     ▼  
          Next.js Web Application  
                     │  
                     ▼  
          FastAPI Backend Gateway  
                     │  
     ┌───────────────┼────────────────┐  
     │               │                │  
     ▼               ▼                ▼  
 Authentication   Recommendation   AI Agronomist  
     │               │                │  
     ▼               ▼                ▼  
 Database      Intelligence      LLM Service  
                     │  
     ┌───────────────┼────────────────────┐  
     ▼               ▼                    ▼  
 Soil Data      Weather Data       Market Data

12\. Core Product Modules 

\# 12\. Core Modules

MVP consists of the following modules.

\-------------------------------------------------

1\.

Authentication

Purpose

User identity management.

Features

• Login

• Registration

• OTP

• Sessions

• Roles

\-------------------------------------------------

2\.

Farmer Profile

Purpose

Store persistent farmer information.

Features

• Personal Information

• Language

• Farm Ownership

• Preferences

\-------------------------------------------------

3\.

Farm Management

Purpose

Store farm-specific information.

Features

• Multiple Farms

• Soil

• Irrigation

• Location

• Crop History (future)

\-------------------------------------------------

4\.

Recommendation Engine

Purpose

Generate personalized crop recommendations.

Inputs

Farm

Weather

Market

Government Policies

Outputs

Ranked Crop Recommendations

\-------------------------------------------------

5\.

AI Agronomist

Purpose

Natural language assistant.

Capabilities

Question Answering

Recommendation Explanation

Agronomic Guidance

Context Retention

\-------------------------------------------------

6\.

Weather Intelligence

Purpose

Provide localized forecasts.

\-------------------------------------------------

7\.

Market Intelligence

Purpose

Provide mandi information.

\-------------------------------------------------

8\.

Forward Contract Module (MVP)

Purpose

Capture farmer interest.

NOT

Contract execution.

\-------------------------------------------------

9\.

Notification Service

Purpose

Deliver alerts.

\-------------------------------------------------

10\.

Admin Platform

Purpose

Manage platform operations.

# **13\. Recommendation Engine**

This is now the heart of Prakruti.

\# Recommendation Engine

\#\# Objective

Generate the three most profitable and practical crops  
for a farmer before sowing.

\---

\#\# Inputs

Farmer Profile

Farm Profile

District

Taluk

Village

GPS

Farm Size

Soil Type

Irrigation

Water Availability

Current Season

Historical Weather

Current Weather

Weather Forecast

Mandi Prices

Historical Prices

Government Policies

MSP

Farmer Preferences

Risk Appetite (future)

Crop Rotation (future)

Historical Recommendations

\---

\#\# Outputs

Top 3 Crops

Overall Score

Profit Estimate

Confidence

Weather Risk

Input Cost

Expected Revenue

Expected Margin

Harvest Window

Alternative Crops

Explanation

Forward Contract Availability

**Recommendation Pipeline**   

**Farmer Input**

**↓**

**Validate Data**

**↓**

**Fetch Weather**

**↓**

**Fetch Market Prices**

**↓**

**Fetch Government Policies**

**↓**

**Generate Candidate Crops**

**↓**

**Score Every Crop**

**↓**

**Rank Crops**

**↓**

**Generate Explanations**

**↓**

**Generate Risks**

**↓**

**Generate Alternatives**

**↓**

**Return Response**

**Business Rules:**  
**Every recommendation MUST:**

**Contain explanation**

**Contain risks**

**Contain confidence**

**Contain alternatives**

**Never recommend incompatible crops**

**Never recommend unavailable crops**

**Handle missing data**

**Handle API failures**

**Remain reproducible**

**Log every recommendation**

**Failure Handling:**  
**Weather unavailable**

**↓**

**Use cached forecast**

**Market unavailable**

**↓**

**Use previous trading day's prices**

**Government API unavailable**

**↓**

**Use cached policy**

**LLM unavailable**

**↓**

**Return deterministic recommendation**

**Recommendation failure**

**↓**

**Graceful error**

**14\. Scoring Engine:**  
\# Crop Scoring Engine

Every candidate crop receives a normalized score.

Overall Score

\=

Soil Score

\+

Weather Score

\+

Market Score

\+

Business Rule Adjustments

\--------------------------------------------------

MVP

Soil Score

Rule Based

Weather Score

Rule Based

Market Score

Rule Based

Business Rules

Deterministic

\--------------------------------------------------

Future

Soil Score

ML Model

Weather Score

ML Model

Market Score

ML Model

\--------------------------------------------------

Final Score

Weighted Combination

Rank

Top Three Returned

Score Object:  
RecommendationScore

cropId

soilScore

weatherScore

marketScore

overallScore

confidence

riskScore

expectedRevenue

expectedCost

expectedProfit

reasoning\[\]

warnings\[\]

alternatives\[\]

# **15\. AI Agronomist**

Now we're defining the AI instead of saying "chatbot."

\# AI Agronomist

Purpose

Conversational agricultural assistant.

Primary Responsibilities

Explain recommendations

Answer farming questions

Explain weather

Explain prices

Provide sowing advice

Provide harvesting advice

Summarize recommendations

Generate weekly action plans

AI Tools:  
The agent NEVER invents data.

Instead it calls tools.

Available Tools

Weather Service

Market Service

Recommendation Engine

Farm Database

Knowledge Base

Government Policies

Future

Disease Detection

Satellite Analysis

Forward Contracts

Prompt Constraints:  
The AI must:

Never fabricate weather.

Never fabricate prices.

Never guarantee profits.

Always explain uncertainty.

Prefer retrieved data.

Always cite data sources internally.

Return structured JSON before generating natural language.

16\. AI Response Pipeline:  
User Question

↓

Classify Intent

↓

Retrieve Context

↓

Retrieve Farm

↓

Retrieve Recommendation

↓

Call Required Tools

↓

Generate Structured Answer

↓

Generate Natural Language

↓

Return Response

\# 17\. Database Design

\#\# 17.1 Design Principles

The database shall be designed to satisfy the following principles.

• Fully normalized (3NF)

• UUID primary keys

• Soft deletion

• Auditability

• Horizontal scalability

• Future ML compatibility

• Recommendation reproducibility

• API-first design

Every recommendation generated by the system shall be reproducible.

No recommendation shall depend upon transient AI memory.

Every recommendation shall be reconstructable using stored inputs.

\---

\#\# Database Technology

Primary Database

PostgreSQL

Provider

Supabase

Extensions

PostGIS (future)

pgvector (future)

Realtime

Supabase Realtime

Storage

Supabase Storage

Authentication

Supabase Auth

Entity Relationship Diagram:  
Users  
 │  
 │ 1:N  
 ▼  
Farms  
 │  
 │ 1:N  
 ▼  
Recommendations  
 │  
 ├──────────────┐  
 │              │  
 ▼              ▼  
Weather      MarketPrices  
 │  
 ▼  
Chats

Users  
 │  
 └──────────────►Notifications

Users  
 │  
 └──────────────►ForwardContractInterest

Dealers  
 │  
 └──────────────►Inventory (Future)

Buyers  
 │  
 └──────────────►Offers (Future)  
USERS TABLE:  
Table

users

Purpose

Platform users.

Columns

id UUID PK

phone

email

full\_name

preferred\_language

role

profile\_photo

created\_at

updated\_at

deleted\_at

Indexes

phone

email

role

FARM TABLE:  
Table

farms

Columns

id

user\_id

farm\_name

district

taluk

village

latitude

longitude

area

unit

soil\_type

water\_source

irrigation

created\_at

updated\_at

Indexes

user\_id

district

taluk

Relationships

One User

↓

Many Farms

# **RECOMMENDATIONS TABLE**

This is one of the most important tables.

Table

recommendations

Purpose

Stores every recommendation ever generated.

Columns

id

user\_id

farm\_id

season

weather\_snapshot

market\_snapshot

soil\_snapshot

recommendation\_version

confidence

created\_at

Relationships

Recommendation

↓

Recommendation Items

Never overwrite.

Always version.

RECOMMENDATION ITEMS:  
recommendation\_items

id

recommendation\_id

crop

rank

overall\_score

soil\_score

weather\_score

market\_score

confidence

expected\_profit

expected\_revenue

expected\_cost

risk\_level

reasoning\_json

CHAT TABLE:  
chat\_sessions

id

user\_id

farm\_id

recommendation\_id

started\_at

ended\_at

chat\_messages

id

session\_id

role

message

tool\_calls

references

created\_at

WEATHER CACHE:  
weather\_cache

id

district

taluk

forecast\_date

temperature

rainfall

humidity

wind\_speed

source

last\_updated

ttl

MARKET CACHE:  
market\_cache

id

crop

mandi

district

price

arrival

msp

updated\_at

source

# **FORWARD CONTRACT INTEREST**

Notice the wording.

NOT contracts.

Interest.

forward\_contract\_interest

id

user\_id

farm\_id

recommendation\_id

crop

estimated\_quantity

expected\_harvest

status

remarks

created\_at

forward\_contract\_interest

id

user\_id

farm\_id

recommendation\_id

crop

estimated\_quantity

expected\_harvest

status

remarks

created\_at

AUDIT LOG:  
audit\_logs

id

actor

action

entity

entity\_id

previous\_state

new\_state

timestamp

# **Recommendation Versioning**

Every recommendation should be immutable.

Recommendation

Version 1

↓

Stored Forever

Version 2

↓

Stored Forever

Version 3

↓

Stored Forever

Never update old recommendations.

Always create new versions.

This allows

• ML comparison

• AI comparison

• User history

• Model evaluation

# **18 Backend Architecture**

We're going to build something AI coding agents LOVE.

backend/

app/

api/

v1/

auth/

farm/

recommendation/

weather/

market/

chat/

forward\_contract/

admin/

core/

database/

models/

schemas/

services/

repositories/

middleware/

utils/

tests/

Service Layer:  
RecommendationService

WeatherService

MarketService

FarmService

ChatService

ForwardContractService

NotificationService

AuthenticationService

Every service owns one responsibility.

No service calls the database directly except through repositories.

Repository Layer:  
RecommendationRepository

FarmRepository

WeatherRepository

MarketRepository

ChatRepository

UserRepository

Repositories isolate SQL from business logic. 

API Gateway:  
Client

↓

Authentication

↓

Validation

↓

Controller

↓

Service

↓

Repository

↓

Database

Recommendation Service Pipeline:  
Receive Request

↓

Validate Farm

↓

Fetch Weather

↓

Fetch Market

↓

Generate Candidate Crops

↓

Score

↓

Rank

↓

Store Recommendation

↓

Return Response

19 Frontend Architecture;  
frontend/

app/

components/

features/

recommendation/

weather/

chat/

farm/

profile/

dealer/

admin/

hooks/

lib/

services/

styles/

public/

# **Components**

Never build giant pages.

Every page consists of reusable components.

RecommendationCard

CropScoreCard

WeatherCard

PriceCard

RiskCard

ExplanationCard

ForwardContractCard

NotificationCard

State Management:  
React Query

↓

Server State

Zustand

↓

Local State

React Context

↓

Authentication

Routing;  
/

/login

/register

/dashboard

/farms

/recommendation

/recommendation/:id

/chat

/weather

/profile

/settings

/admin

# **20 API Specification**

Now we define the actual software contract.

Authentication   
\</\>http  
POST

/api/v1/auth/login

Request

JSON  
{  
  "phone":"9876543210"  
}

Response 

JSON  
{  
  "success":true,  
  "otp\_sent":true  
}

Verify OTP   
\</\>http  
POST

/api/v1/auth/verify

Farm   
\</\>http  
POST

/api/v1/farms  
\</\>http  
GET

/api/v1/farms  
\</\>http  
PUT

/api/v1/farms/{id}  
\</\>http  
DELETE

/api/v1/farms/{id}

Recommendation 

\</\>http  
POST

/api/v1/recommendation

Request   
\</\>JSON  
{  
  "farmId":"uuid"  
}  
Response   
\</\>JSON  
{  
 "recommendationId":"",  
 "crops":\[\]  
}  
Chat   
POST

/api/v1/chat  
Request   
{  
 "recommendationId":"",  
 "message":""  
}  
Weather   
GET

/api/v1/weather  
Market   
GET

/api/v1/market

Forward Contract Interest   
POST

/api/v1/forward-interest

Request   
{  
 "recommendationId":"",  
 "crop":"",  
 "estimatedQuantity":""  
}  
21\. Authentication & Authorization   
\# 21\. Authentication & Authorization

\#\# 21.1 Objectives

The authentication system shall provide secure, scalable and frictionless  
access to the Prakruti platform while minimizing onboarding friction for  
farmers.

Authentication shall prioritize simplicity over complexity.

The target user should be able to complete authentication in under  
30 seconds.

\---

\#\# Authentication Method

Primary

Mobile Number \+ OTP

Future

Google Login

Government Digital Identity

Farmer ID

Aadhaar Integration (Future)

\---

\#\# Roles

ROLE\_FARMER

ROLE\_DEALER

ROLE\_BUYER

ROLE\_ADMIN

ROLE\_SUPER\_ADMIN

\---

\#\# Session Lifecycle

User Opens App

↓

Enter Mobile Number

↓

OTP Sent

↓

OTP Verification

↓

JWT Access Token Generated

↓

Refresh Token Generated

↓

Authenticated Session

↓

Dashboard

\---

\#\# JWT

Access Token

Lifetime

15 Minutes

Refresh Token

Lifetime

30 Days

Storage

Secure HTTP Only Cookies (Web)

Encrypted Secure Storage (Mobile)

\---

\#\# Authorization

Role Based Access Control

Permissions

Farmer

• Own Profile

• Own Farms

• Own Recommendations

Dealer

• Assigned Farmers

• Inventory

Buyer

• Offers

Admin

• Everything except platform configuration

Super Admin

Complete Platform

\---

\#\# OTP Security

Maximum Attempts

5

Cooldown

60 Seconds

OTP Expiry

5 Minutes

Rate Limit

3 OTP requests / hour / number

Device Fingerprinting

Future

\---

\#\# Passwords

No passwords in MVP.

Authentication is OTP-only.

Future versions may support passkeys.

\---

\#\# Security Rules

Every API must validate JWT.

Every write operation must validate ownership.

Every admin endpoint must verify permissions.

Every token shall be revocable.

\---

\#\# Acceptance Criteria

✓ Login \<30 seconds

✓ OTP Delivery

✓ JWT Refresh

✓ Secure Logout

✓ Session Persistence

✓ Role Validation

# **22\. AI Architecture**

This is going to be the biggest chapter in the entire document.

\# 22\. AI Architecture

\#\# Vision

Prakruti does not use AI as a chatbot.

Prakruti uses AI as a decision-support platform.

Every recommendation should be:

Explainable

Reproducible

Auditable

Traceable

Confidence-scored

\---

\#\# AI Layers

User

↓

AI Agronomist

↓

Recommendation Orchestrator

↓

Recommendation Providers

↓

Government APIs

↓

Database

↓

External Services

AI Components;  
1\.

Recommendation Orchestrator

Responsibilities

Coordinate recommendation generation.

Call intelligence providers.

Merge outputs.

Rank crops.

Generate confidence.

Store recommendations.

Never generate natural language.

Outputs JSON only.

\--------------------------------------------------

2\.

AI Agronomist

Responsibilities

Explain recommendations.

Answer questions.

Generate action plans.

Interpret weather.

Interpret prices.

Explain uncertainty.

Never fabricate.

Always cite retrieved context.

\--------------------------------------------------

3\.

Knowledge Retrieval

Responsibilities

Retrieve

Government Schemes

Agronomic Knowledge

Crop Data

Internal Documentation

Farmer History

Recommendations

\--------------------------------------------------

4\.

Tool Layer

Available Tools

Recommendation Service

Weather Service

Market Service

Farm Service

Government Policy Service

Forward Contract Service (Future)

Disease Detection (Future)

Satellite Analysis (Future)

Recommendation Orchestrator:  
Recommendation Request

↓

Validate Input

↓

Retrieve Farm

↓

Retrieve Weather

↓

Retrieve Market

↓

Retrieve Policies

↓

Call Soil Provider

↓

Call Weather Provider

↓

Call Market Provider

↓

Merge Scores

↓

Generate Recommendation

↓

Persist

↓

Return JSON

## **Recommendation Provider Interface**

Every intelligence provider must implement:

class RecommendationProvider:

    def score(  
        self,  
        farm,  
        weather,  
        market  
    ) \-\> RecommendationScore:  
        ...  
his allows us to swap rule-based logic for ML later. 

## **LLM Layer**

The system shall remain LLM-agnostic.

Supported Providers

OpenRouter

OpenAI

Anthropic

Google Gemini

DeepSeek

Qwen

Kimi

Local Models (Future)

LLM providers should be configurable without code changes.

Prompt Pipeline:  
User Message

↓

Intent Detection

↓

Retrieve Context

↓

Retrieve Recommendation

↓

Retrieve Farm

↓

Retrieve Weather

↓

Call Required Tools

↓

Generate Structured JSON

↓

Generate Natural Language

↓

Return

## **AI Safety**

Never guarantee profits.

Never invent weather.

Never invent prices.

Never invent government policies.

Always disclose uncertainty.

Always prefer retrieved information.

## **Hallucination Prevention**

AI responses shall prioritize:

Tool Output

↓

Database

↓

Knowledge Base

↓

LLM Reasoning

The LLM should never answer from memory when authoritative data is available.

---

## **Confidence**

Confidence Score

Range

0.0–1.0

Factors

Weather Availability

Market Freshness

Data Completeness

Recommendation Stability

API Availability

23\. Prompt Engineering:  
\# Prompt Engineering

The platform shall use structured prompts.

Every AI interaction consists of:

System Prompt

Developer Prompt

Retrieved Context

Tool Outputs

User Prompt

No business logic shall exist inside prompts.

Business logic belongs inside backend services.

Prompts are responsible only for reasoning and explanation.

## **System Prompt**

The AI shall be instructed to:

* behave as an agricultural advisor  
* avoid hallucinations  
* explain reasoning  
* avoid financial guarantees  
* admit uncertainty  
* use tool outputs as the source of truth

---

## **Output Format**

Every AI response must first generate structured JSON.

Example

{  
  "summary": "...",  
  "recommendation": "...",  
  "confidence": 0.83,  
  "risks": \[\],  
  "nextSteps": \[\]  
}  
Natural language is generated only after structured validation. 

24\. Security   
\# Security

Threat Model

Prompt Injection

SQL Injection

Cross Site Scripting

CSRF

Broken Authentication

JWT Theft

Secrets Exposure

Rate Abuse

Data Leakage

\---

Security Layers

Authentication

Authorization

Input Validation

Rate Limiting

Logging

Monitoring

Encryption

Backups

Audit

## **Data Encryption**

At Rest

AES-256

In Transit

TLS 1.3

Passwords

None (OTP MVP)

Future

Argon2

---

## **Secrets**

Never stored inside source code.

Secrets Manager

Environment Variables

Production Vault

---

## **Prompt Injection Defense**

User prompts shall never directly influence:

System Prompt

Tool Definitions

Backend Rules

Developer Instructions

Tool outputs must be validated before reaching the LLM.

---

## **API Security**

Every endpoint:

JWT Validation

Ownership Validation

Input Validation

Rate Limiting

Structured Logging

---

## **Audit Logging**

Every critical action shall generate an immutable audit log.

Events

Login

Recommendation Generated

Recommendation Accepted

Profile Updated

Admin Actions

Forward Contract Requests

25\. Notification System:  
Notification Channels

In-App

Push Notifications

SMS (Future)

WhatsApp (Future)

Email (Admin)

\---

Notification Types

Recommendation Ready

Weather Alert

Price Alert

Government Scheme

Forward Contract Update

System Announcement

Notification Pipeline:  
Trigger

↓

Notification Service

↓

Preference Check

↓

Queue

↓

Delivery

↓

Retry

↓

Success

↓

Log

## **User Preferences**

Users may configure:

* language  
* quiet hours  
* weather alerts  
* market alerts  
* recommendation reminders

26\. External Integrations:  
MVP

Supabase

OpenWeather

AGMARKNET

Google Maps

OpenRouter

\---

Version 2

IMD

eNAM

BHASHINI

Government Scheme APIs

Satellite APIs

Insurance APIs

NBFC APIs

Digital Signature Providers

## **API Adapter Pattern**

Every external integration shall be wrapped by an adapter.

The rest of the system must never depend directly on vendor SDKs.

This enables providers to be replaced without affecting business logic.

# **27\. Observability & Analytics**

\# 27\. Observability & Analytics

\#\# Philosophy

Every action performed inside the platform shall be observable.

No important event should occur without generating telemetry.

Every recommendation should be traceable.

Every AI response should be reproducible.

Every failure should be diagnosable.

\---

\#\# Observability Pillars

Logging

Metrics

Tracing

Audit

Health Checks

\---

\#\# Logging

Every service shall produce structured JSON logs.

Required Fields

timestamp

service

environment

request\_id

user\_id

farm\_id

recommendation\_id

level

message

latency

status\_code

\---

\#\# Log Levels

TRACE

DEBUG

INFO

WARN

ERROR

FATAL

\---

\#\# Request Tracing

Every request receives

request\_id

Every downstream service propagates the same ID.

Allows complete request reconstruction.

\---

\#\# Metrics

Authentication

Successful Logins

Failed Logins

OTP Failures

JWT Refreshes

Recommendation Metrics

Recommendations Generated

Average Recommendation Time

Average Confidence

Recommendation Acceptance Rate

Weather Metrics

Cache Hit Rate

API Latency

API Failures

Market Metrics

Data Freshness

Price Retrieval Time

Failed Requests

AI Metrics

Average Response Time

Prompt Tokens

Completion Tokens

Tool Calls

Hallucination Flags

Conversation Length

Database Metrics

Query Latency

Connections

Failed Queries

Slow Queries

Storage

Infrastructure Metrics

CPU

Memory

Disk

Container Health

Network

\---

\#\# Health Endpoints

/health

Returns

Application Status

Database Status

Weather API

Market API

AI Availability

Cache Status

\---

\#\# Dashboard

System Dashboard

Users

Recommendations

Chats

Weather

Market

Infrastructure

Error Rates

Alerts

28\. Testing Strategy:  
\# 28\. Testing Strategy

Testing Philosophy

Every feature must be tested before deployment.

Every bug shall receive a regression test.

Every API shall have automated tests.

Every AI workflow shall have evaluation tests.

\---

Testing Pyramid

            E2E

      Integration

        Unit Tests

\---

Unit Testing

Coverage Target

90%

Framework

Pytest

Frontend

Vitest

Testing Scope

Business Logic

Validators

Repositories

Scoring Engine

Utilities

\---

Integration Testing

Database

Authentication

Recommendation Pipeline

Weather Service

Market Service

Chat Service

Forward Contract Interest

\---

API Testing

Every endpoint shall include

Success

Authentication Failure

Authorization Failure

Validation Failure

Rate Limit

Malformed Payload

Timeout

Unexpected Exception

\---

End-to-End Testing

Playwright

Scenarios

Farmer Registration

Farm Creation

Recommendation

AI Chat

Forward Interest

Logout

\---

AI Evaluation

Golden Dataset

Recommendation Consistency

Prompt Regression

Hallucination Detection

Latency

Tool Usage

Confidence Stability

\---

Performance Testing

Recommendation

Target

\<10 seconds

Authentication

\<2 seconds

Dashboard

\<2 seconds

Chat

\<8 seconds

\---

Security Testing

JWT

Authorization

SQL Injection

Prompt Injection

XSS

CSRF

Rate Limiting

29\. DevOps & Deployment:  
\# 29\. DevOps

Development Philosophy

One Command Setup

Docker First

Environment Consistency

CI/CD

Automated Testing

Zero Downtime Deployment

\---

Environments

Development

Testing

Staging

Production

\---

Repository

GitHub

Branch Strategy

main

develop

feature/\*

hotfix/\*

release/\*

\---

CI Pipeline

Commit

↓

Lint

↓

Unit Tests

↓

Integration Tests

↓

Build

↓

Docker Build

↓

Deploy Staging

↓

Approval

↓

Production

\---

Docker

Frontend Container

Backend Container

Redis

PostgreSQL (local)

Future Workers

\---

Secrets

GitHub Secrets

Environment Variables

Production Secret Manager

\---

Backups

Daily Database Backup

Weekly Full Backup

Monthly Archive

Retention

90 Days

\---

Monitoring

Uptime

Error Rate

Latency

Recommendation Failures

Infrastructure Health

# **30\. Product Backlog**

This section will eventually contain **300+ engineering tickets**.

For now we define the format.

\# Product Backlog

Ticket Format

ID

Title

Description

Priority

Dependencies

Acceptance Criteria

Estimated Effort

Sprint

Status

Example:  
FR-001

Implement OTP Authentication

Priority

Critical

Dependencies

Supabase Auth

Acceptance Criteria

OTP Login

Session

Logout

Role Assignment

Definition of Done

Tests Passing

Documentation Updated

Code Reviewed

Merged

Epic Structure:  
Epic

Authentication

↓

Story

OTP Login

↓

Task

Create Endpoint

↓

Subtask

Validate OTP

31\. Sprint Roadmap:  
Sprint 0

Repository

Documentation

Architecture

Supabase

Authentication

\---

Sprint 1

Farmer Profile

Farm Management

Recommendation UI

\---

Sprint 2

Recommendation Engine

Weather

Market

Caching

\---

Sprint 3

AI Agronomist

Chat

Memory

Tool Calling

\---

Sprint 4

Forward Contract Interest

Notifications

Analytics

\---

Sprint 5

Admin Dashboard

Recommendation Audit

API Monitoring

\---

Sprint 6

Deployment

Performance

Testing

Production Release

32\. Coding Standards:  
Language

Python

TypeScript

\---

Formatting

Black

isort

Prettier

ESLint

\---

Naming

snake\_case

Python

camelCase

Variables

PascalCase

Components

UPPER\_CASE

Constants

\---

Functions

Single Responsibility

Pure whenever possible

No side effects

\---

Documentation

Every API documented.

Every service documented.

Every public function documented.

\---

Comments

Explain WHY.

Never explain WHAT.

\---

Error Handling

Never swallow exceptions.

Always return structured errors.

# **33\. AI Coding Agent Handbook**

This section does not exist in traditional PRDs.

I'm adding it because **it dramatically improves AI-assisted development**.

\# AI Coding Rules

The coding agent must NEVER:

Change unrelated files.

Modify APIs without updating documentation.

Modify the database without creating migrations.

Remove tests.

Hardcode secrets.

Invent business rules.

Skip validation.

Every Feature Request:  
Before implementation

Understand requirement.

Identify affected files.

Identify affected APIs.

Identify affected tables.

Plan implementation.

Implement.

Run tests.

Fix failures.

Update documentation.

Commit.

Definition of Done:  
Feature Complete

Code Reviewed

Tests Passing

No Linter Errors

Documentation Updated

Migration Included

API Updated

No Known Bugs

## **AI Output Format**

Every implementation must begin with

Implementation Plan

Files To Modify

Database Changes

API Changes

Dependencies

Risk Assessment

Estimated Complexity

Only then generate code. 

# **34\. Future ML Migration Strategy**

This is one of the most important architectural sections.

Current Architecture

Rule Based Providers

↓

Stable Interface

↓

Recommendation Engine

↓

Frontend

Future

ML Providers

↓

Same Interface

↓

Recommendation Engine

↓

Frontend

## **Soil Provider**

Current

Rules

Future

Random Forest

XGBoost

---

## **Weather Provider**

Current

Rules

Future

LightGBM

Transformer

---

## **Market Provider**

Current

Rules

Future

Prophet

XGBoost

Temporal Fusion Transformer

---

## **Migration Rule**

The Recommendation Engine shall never know whether a provider is:

Rule Based

Machine Learning

External API

Hybrid

Only the provider implementation changes.

No API changes.

No database changes.

No frontend changes.

\---

\# 35\. Appendices

\`\`\`\`markdown  
Architecture Decision Records (ADR)

Glossary

Dataset Catalogue

Government APIs

Prompt Library

ER Diagrams

Sequence Diagrams

Data Flow Diagrams

OpenAPI Specification

JSON Schemas

Error Catalogue

Business Rules Catalogue

Acceptance Criteria Catalogue

Deployment Checklist

Release Checklist

Security Checklist

Production Runbook

Incident Response Guide

Disaster Recovery Plan

Developer Onboarding Guide

AI Coding Prompt Library

Future Research Notes

Version History

