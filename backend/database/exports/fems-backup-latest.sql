--
-- PostgreSQL database dump
--

\restrict 5Yo8FOAhp0oFXFCS1XhwbshZFaX0NoA0Lq03lh3gfPSTpRxjht1WIlSPMaZibX7

-- Dumped from database version 18.0
-- Dumped by pg_dump version 18.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: postgres
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO postgres;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON SCHEMA public IS '';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: FireExtinguisher; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."FireExtinguisher" (
    id text NOT NULL,
    "serialNumber" text NOT NULL,
    location text NOT NULL,
    type text NOT NULL,
    size text NOT NULL,
    "installationDate" timestamp(3) without time zone NOT NULL,
    "expiryDate" timestamp(3) without time zone NOT NULL,
    status text DEFAULT 'ACTIVE'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."FireExtinguisher" OWNER TO postgres;

--
-- Name: Inspection; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Inspection" (
    id text NOT NULL,
    "extinguisherId" text NOT NULL,
    "scheduledById" text NOT NULL,
    "inspectorId" text,
    "inspectionDate" timestamp(3) without time zone NOT NULL,
    "inspectionTime" text NOT NULL,
    status text DEFAULT 'SCHEDULED'::text NOT NULL,
    "resultNotes" text,
    "completedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Inspection" OWNER TO postgres;

--
-- Name: MaintenanceLog; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."MaintenanceLog" (
    id text NOT NULL,
    "extinguisherId" text NOT NULL,
    "inspectorId" text NOT NULL,
    "actionTaken" text NOT NULL,
    "maintenanceDate" timestamp(3) without time zone NOT NULL,
    "issuesIdentified" text,
    "notesAndRecommendations" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."MaintenanceLog" OWNER TO postgres;

--
-- Name: Notification; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Notification" (
    id text NOT NULL,
    "userId" text NOT NULL,
    type text NOT NULL,
    message text NOT NULL,
    read boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Notification" OWNER TO postgres;

--
-- Name: PasswordResetToken; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."PasswordResetToken" (
    id text NOT NULL,
    token text NOT NULL,
    "userId" text NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    used boolean DEFAULT false NOT NULL
);


ALTER TABLE public."PasswordResetToken" OWNER TO postgres;

--
-- Name: User; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."User" (
    id text NOT NULL,
    "firstName" text NOT NULL,
    "lastName" text NOT NULL,
    email text NOT NULL,
    "passwordHash" text NOT NULL,
    role text DEFAULT 'USER'::text NOT NULL,
    enabled boolean DEFAULT true NOT NULL,
    "emailVerified" boolean DEFAULT false NOT NULL,
    "verificationToken" text,
    "verificationTokenExpiry" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."User" OWNER TO postgres;

--
-- Data for Name: FireExtinguisher; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."FireExtinguisher" (id, "serialNumber", location, type, size, "installationDate", "expiryDate", status, "createdAt", "updatedAt") FROM stdin;
c6f46845-5f21-4711-a3fb-49de7705e211	FE-RW-2024-001	Building A — Floor 1 Lobby	DRY_CHEMICAL	LB_5	2024-01-15 00:00:00	2026-01-15 00:00:00	ACTIVE	2026-06-03 07:31:15.003	2026-06-03 07:31:15.003
b970e7c4-e7bf-4f91-b078-c9e18993e397	FE-RW-2024-002	Building A — Floor 2 East Corridor	CO2	LB_9	2024-02-10 00:00:00	2025-01-01 00:00:00	EXPIRED	2026-06-03 07:31:15.006	2026-06-03 07:31:15.006
c1164bc5-30ad-4664-9a5a-978e0a12cec3	FE-RW-2024-003	Warehouse B — Loading Dock	FOAM	LB_12	2023-08-20 00:00:00	2027-08-20 00:00:00	ACTIVE	2026-06-03 07:31:15.007	2026-06-03 07:31:15.007
86f058dc-f67b-4099-9da5-b75e9125ee71	FE-RW-2024-004	Building C — Server Room	CO2	LB_1_5	2024-05-01 00:00:00	2026-05-01 00:00:00	MAINTENANCE	2026-06-03 07:31:15.008	2026-06-03 07:31:15.008
227d1df6-7931-4c96-938d-8eb08895f51f	FE-RW-2024-005	Parking Garage — Level P2	WATER	LB_5	2024-03-12 00:00:00	2026-03-12 00:00:00	ACTIVE	2026-06-03 07:31:15.01	2026-06-03 07:31:15.01
e527c6e4-1789-4e1b-a511-eadce2a54dca	FE-RW-2024-006	Cafeteria — Main Kitchen	DRY_CHEMICAL	LB_9	2024-04-01 00:00:00	2026-04-01 00:00:00	ACTIVE	2026-06-03 07:31:15.011	2026-06-03 07:31:15.011
8f38c935-0945-4645-81dc-403f1ee99470	FE-RW-2024-007	Building B — Reception Hall	CO2	LB_5	2024-06-10 00:00:00	2026-06-10 00:00:00	ACTIVE	2026-06-03 07:31:15.012	2026-06-03 07:31:15.012
c2aa71d6-ba9e-43f8-be90-e17410c2b065	FE-RW-2024-008	Warehouse A — Storage Room	FOAM	LB_12	2023-11-05 00:00:00	2025-05-01 00:00:00	EXPIRED	2026-06-03 07:31:15.014	2026-06-03 07:31:15.014
8da18156-9339-408b-85b6-ac6064d81654	FE-RW-2025-009	Building D — Conference Room	DRY_CHEMICAL	LB_5	2025-01-20 00:00:00	2027-01-20 00:00:00	ACTIVE	2026-06-03 07:31:15.015	2026-06-03 07:31:15.015
4b9ba958-4e8b-4399-8d21-367cfa3f838d	FE-RW-2025-010	Building A — Floor 3 Office	WATER	LB_9	2025-02-15 00:00:00	2027-02-15 00:00:00	ACTIVE	2026-06-03 07:31:15.016	2026-06-03 07:31:15.016
e31a958a-c014-4ad0-943b-ba6b68083713	FE-RWA-2025-34	Building D - Floor 2 Reception	WATER	LB_9	2026-06-01 00:00:00	2026-08-06 00:00:00	ACTIVE	2026-06-03 09:18:42.367	2026-06-03 09:18:42.367
a5b426f5-8e29-4f34-8143-d85de05ae171	FE-RWA-2025-034	Building D - Floor 2 Reception	WATER	LB_9	2026-06-01 00:00:00	2026-10-07 00:00:00	ACTIVE	2026-06-03 09:20:10.031	2026-06-03 09:20:10.031
56990a2d-ffb2-4d67-8057-812178821da3	FE-RWA-2025-089	Building E - Floor 3 Exit	FOAM	LB_12	2026-06-01 00:00:00	2026-08-07 00:00:00	ACTIVE	2026-06-03 09:22:42.843	2026-06-03 09:22:42.843
36f9ad6f-4158-49bc-8ac2-c69d24b2bd05	FE-RWA-2025-099	Building A - Floor 1 Bathroom	CO2	LB_2_5	2026-06-01 00:00:00	2026-10-06 00:00:00	ACTIVE	2026-06-03 09:24:04.322	2026-06-03 09:24:04.322
\.


--
-- Data for Name: Inspection; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Inspection" (id, "extinguisherId", "scheduledById", "inspectorId", "inspectionDate", "inspectionTime", status, "resultNotes", "completedAt", "createdAt", "updatedAt") FROM stdin;
f59e00b7-69ca-4348-bbca-651adbd1c7cf	c6f46845-5f21-4711-a3fb-49de7705e211	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-10 07:31:15.017	09:00	SCHEDULED	\N	\N	2026-06-03 07:31:15.018	2026-06-03 07:31:15.018
0b9dde04-b330-4e8b-ac6b-e1c2ecc66e8c	b970e7c4-e7bf-4f91-b078-c9e18993e397	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-05-20 07:31:15.017	14:30	OVERDUE	\N	\N	2026-06-03 07:31:15.02	2026-06-03 07:31:15.02
4ae633a5-07aa-4550-a481-be29021cda41	c1164bc5-30ad-4664-9a5a-978e0a12cec3	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-04 07:31:15.017	10:00	COMPLETED	All checks passed. Extinguisher in excellent condition.	2026-05-05 07:31:15.017	2026-06-03 07:31:15.021	2026-06-03 07:31:15.021
12cf01d2-8884-43ab-85fb-60e4b8593e6d	227d1df6-7931-4c96-938d-8eb08895f51f	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-17 07:31:15.017	11:00	SCHEDULED	\N	\N	2026-06-03 07:31:15.022	2026-06-03 07:31:15.022
7881b160-26ed-4095-932b-e2c622346cbb	8f38c935-0945-4645-81dc-403f1ee99470	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-27 07:31:15.017	15:30	OVERDUE	\N	\N	2026-06-03 07:31:15.023	2026-06-03 07:31:15.023
48a35cc0-1f10-4358-ac01-60b892b7ccbd	8da18156-9339-408b-85b6-ac6064d81654	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-04-04 07:31:15.017	09:30	COMPLETED	Pressure checked. Safety pin intact. Unit operational.	2026-04-05 07:31:15.017	2026-06-03 07:31:15.024	2026-06-03 07:31:15.024
a0a082c8-c9df-468f-a12e-3c3185fc6129	c6f46845-5f21-4711-a3fb-49de7705e211	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-10 07:40:29.383	09:00	SCHEDULED	\N	\N	2026-06-03 07:40:29.384	2026-06-03 07:40:29.384
955543fe-c99b-4b37-9453-39387cd5e320	b970e7c4-e7bf-4f91-b078-c9e18993e397	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-05-20 07:40:29.383	14:30	OVERDUE	\N	\N	2026-06-03 07:40:29.428	2026-06-03 07:40:29.428
9da33e7e-ba9c-4b8b-a7ec-8f58413913fc	c1164bc5-30ad-4664-9a5a-978e0a12cec3	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-04 07:40:29.383	10:00	COMPLETED	All checks passed. Extinguisher in excellent condition.	2026-05-05 07:40:29.383	2026-06-03 07:40:29.43	2026-06-03 07:40:29.43
ede5236e-03a3-487d-a184-ee53a0e4b189	227d1df6-7931-4c96-938d-8eb08895f51f	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-17 07:40:29.383	11:00	SCHEDULED	\N	\N	2026-06-03 07:40:29.431	2026-06-03 07:40:29.431
da0598c7-3036-4631-8c0e-5fac1b561e50	8f38c935-0945-4645-81dc-403f1ee99470	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-27 07:40:29.383	15:30	OVERDUE	\N	\N	2026-06-03 07:40:29.433	2026-06-03 07:40:29.433
4783156d-a303-4ecd-bd8e-760c0c67eefb	8da18156-9339-408b-85b6-ac6064d81654	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-04-04 07:40:29.383	09:30	COMPLETED	Pressure checked. Safety pin intact. Unit operational.	2026-04-05 07:40:29.383	2026-06-03 07:40:29.434	2026-06-03 07:40:29.434
c372cbdf-d290-487c-b6aa-b0c433110754	c6f46845-5f21-4711-a3fb-49de7705e211	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-10 09:01:33.323	09:00	SCHEDULED	\N	\N	2026-06-03 09:01:33.324	2026-06-03 09:01:33.324
38e91176-4799-4ad5-8c98-4e354da64624	b970e7c4-e7bf-4f91-b078-c9e18993e397	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-05-20 09:01:33.323	14:30	OVERDUE	\N	\N	2026-06-03 09:01:33.331	2026-06-03 09:01:33.331
fb1827c7-244f-4fcd-ac41-41972f85d82d	c1164bc5-30ad-4664-9a5a-978e0a12cec3	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-04 09:01:33.323	10:00	COMPLETED	All checks passed. Extinguisher in excellent condition.	2026-05-05 09:01:33.323	2026-06-03 09:01:33.332	2026-06-03 09:01:33.332
2d80f2c4-86bf-484e-ac88-f57b94886347	227d1df6-7931-4c96-938d-8eb08895f51f	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-17 09:01:33.323	11:00	SCHEDULED	\N	\N	2026-06-03 09:01:33.335	2026-06-03 09:01:33.335
92571f14-6cf9-4feb-829d-f9513336fd11	8f38c935-0945-4645-81dc-403f1ee99470	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-27 09:01:33.323	15:30	OVERDUE	\N	\N	2026-06-03 09:01:33.337	2026-06-03 09:01:33.337
c27391ae-1dd5-4772-9af0-a3aa56ccc16e	8da18156-9339-408b-85b6-ac6064d81654	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-04-04 09:01:33.323	09:30	COMPLETED	Pressure checked. Safety pin intact. Unit operational.	2026-04-05 09:01:33.323	2026-06-03 09:01:33.339	2026-06-03 09:01:33.339
002f86b9-d2e4-49a9-aa70-7707372ce349	36f9ad6f-4158-49bc-8ac2-c69d24b2bd05	31dfb208-0b54-4a51-a0e0-d5bc0b78bd83	\N	2026-06-03 00:00:00	14:00	SCHEDULED	\N	\N	2026-06-03 09:25:59.649	2026-06-03 09:25:59.649
d8781bc9-2efc-448a-aee2-eb6419a4e4d1	36f9ad6f-4158-49bc-8ac2-c69d24b2bd05	730b059f-1998-4ced-898f-b3454c2920d0	\N	2026-06-06 00:00:00	11:00	SCHEDULED	\N	\N	2026-06-03 10:32:50.747	2026-06-03 10:32:50.747
d78b7e4f-54cf-4cdf-bc7f-cd12345ac505	36f9ad6f-4158-49bc-8ac2-c69d24b2bd05	730b059f-1998-4ced-898f-b3454c2920d0	\N	2026-06-06 00:00:00	11:00	SCHEDULED	\N	\N	2026-06-03 10:40:40.878	2026-06-03 10:40:40.878
d3ae3543-a72e-412e-b37a-db23bd56ec5b	c6f46845-5f21-4711-a3fb-49de7705e211	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-10 10:41:37.515	09:00	SCHEDULED	\N	\N	2026-06-03 10:41:37.516	2026-06-03 10:41:37.516
005a00e6-6797-4cb8-b2ab-3270d983e742	b970e7c4-e7bf-4f91-b078-c9e18993e397	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-05-20 10:41:37.515	14:30	OVERDUE	\N	\N	2026-06-03 10:41:37.519	2026-06-03 10:41:37.519
e14f5a52-30c0-4aef-b768-5ce6db237f26	c1164bc5-30ad-4664-9a5a-978e0a12cec3	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-04 10:41:37.515	10:00	COMPLETED	All checks passed. Extinguisher in excellent condition.	2026-05-05 10:41:37.515	2026-06-03 10:41:37.52	2026-06-03 10:41:37.52
1e3bb457-2558-4e88-8a5f-cfdc796f8785	227d1df6-7931-4c96-938d-8eb08895f51f	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-17 10:41:37.515	11:00	SCHEDULED	\N	\N	2026-06-03 10:41:37.521	2026-06-03 10:41:37.521
3d761bf3-dd0e-4e51-8a58-3ce9de210cc0	8f38c935-0945-4645-81dc-403f1ee99470	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-27 10:41:37.515	15:30	OVERDUE	\N	\N	2026-06-03 10:41:37.523	2026-06-03 10:41:37.523
8629aa41-4c2a-437e-9536-0921403f488b	8da18156-9339-408b-85b6-ac6064d81654	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-04-04 10:41:37.515	09:30	COMPLETED	Pressure checked. Safety pin intact. Unit operational.	2026-04-05 10:41:37.515	2026-06-03 10:41:37.523	2026-06-03 10:41:37.523
dc880354-bf31-4931-8589-40e565fbf63a	36f9ad6f-4158-49bc-8ac2-c69d24b2bd05	730b059f-1998-4ced-898f-b3454c2920d0	\N	2026-06-06 00:00:00	11:00	SCHEDULED	\N	\N	2026-06-03 10:41:45.954	2026-06-03 10:41:45.954
b69d2423-15b6-41c2-b112-7106bd92f2b7	c6f46845-5f21-4711-a3fb-49de7705e211	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-10 10:42:23.056	09:00	SCHEDULED	\N	\N	2026-06-03 10:42:23.058	2026-06-03 10:42:23.058
dfb43309-f5e9-4a2b-968a-7d170d5951b2	b970e7c4-e7bf-4f91-b078-c9e18993e397	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-05-20 10:42:23.056	14:30	OVERDUE	\N	\N	2026-06-03 10:42:23.061	2026-06-03 10:42:23.061
2fae3e8b-2e8f-4462-856e-63522d0d3aae	c1164bc5-30ad-4664-9a5a-978e0a12cec3	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-04 10:42:23.056	10:00	COMPLETED	All checks passed. Extinguisher in excellent condition.	2026-05-05 10:42:23.056	2026-06-03 10:42:23.061	2026-06-03 10:42:23.061
60011f69-d566-4ee3-a55d-439b0375d13d	227d1df6-7931-4c96-938d-8eb08895f51f	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-17 10:42:23.056	11:00	SCHEDULED	\N	\N	2026-06-03 10:42:23.062	2026-06-03 10:42:23.062
95aced4b-2ba6-4a2e-88aa-e92573444297	8f38c935-0945-4645-81dc-403f1ee99470	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-27 10:42:23.056	15:30	OVERDUE	\N	\N	2026-06-03 10:42:23.063	2026-06-03 10:42:23.063
d4a65a27-bbb3-4220-808f-a6568714b975	8da18156-9339-408b-85b6-ac6064d81654	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-04-04 10:42:23.056	09:30	COMPLETED	Pressure checked. Safety pin intact. Unit operational.	2026-04-05 10:42:23.056	2026-06-03 10:42:23.064	2026-06-03 10:42:23.064
ae37172d-eca7-44d6-ae54-bb0c3ae11f4e	c6f46845-5f21-4711-a3fb-49de7705e211	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-10 10:43:02.933	09:00	SCHEDULED	\N	\N	2026-06-03 10:43:02.935	2026-06-03 10:43:02.935
4f5bff9b-37b0-4610-afc9-dd7f68107aa4	b970e7c4-e7bf-4f91-b078-c9e18993e397	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-05-20 10:43:02.933	14:30	OVERDUE	\N	\N	2026-06-03 10:43:02.944	2026-06-03 10:43:02.944
c1d5b947-31bf-4d75-ba6f-316240b9c408	c1164bc5-30ad-4664-9a5a-978e0a12cec3	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-04 10:43:02.933	10:00	COMPLETED	All checks passed. Extinguisher in excellent condition.	2026-05-05 10:43:02.933	2026-06-03 10:43:02.945	2026-06-03 10:43:02.945
5859e5f4-3019-444c-b89e-3ee15baf7efd	227d1df6-7931-4c96-938d-8eb08895f51f	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-06-17 10:43:02.933	11:00	SCHEDULED	\N	\N	2026-06-03 10:43:02.946	2026-06-03 10:43:02.946
29a4e7b9-e385-4f58-8d81-0cc1327734f5	8f38c935-0945-4645-81dc-403f1ee99470	730b059f-1998-4ced-898f-b3454c2920d0	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	2026-05-27 10:43:02.933	15:30	OVERDUE	\N	\N	2026-06-03 10:43:02.947	2026-06-03 10:43:02.947
2a0d7008-d481-4fcf-9f88-6c6aa337eb0e	8da18156-9339-408b-85b6-ac6064d81654	730b059f-1998-4ced-898f-b3454c2920d0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	2026-04-04 10:43:02.933	09:30	COMPLETED	Pressure checked. Safety pin intact. Unit operational.	2026-04-05 10:43:02.933	2026-06-03 10:43:02.947	2026-06-03 10:43:02.947
1c464c38-5d4e-4014-8ae5-e9fda76fd3c3	8f38c935-0945-4645-81dc-403f1ee99470	31dfb208-0b54-4a51-a0e0-d5bc0b78bd83	\N	2026-06-04 00:00:00	15:00	SCHEDULED	\N	\N	2026-06-03 11:01:25.64	2026-06-03 11:01:25.64
9a225580-3548-419c-8f3f-e8366831a322	36f9ad6f-4158-49bc-8ac2-c69d24b2bd05	730b059f-1998-4ced-898f-b3454c2920d0	\N	2026-06-06 00:00:00	11:00	SCHEDULED	\N	\N	2026-06-03 11:08:20.553	2026-06-03 11:08:20.553
a5df79ea-50b4-45d7-8c5a-0ccb82f16e50	36f9ad6f-4158-49bc-8ac2-c69d24b2bd05	730b059f-1998-4ced-898f-b3454c2920d0	\N	2026-06-06 00:00:00	11:00	SCHEDULED	\N	\N	2026-06-03 11:11:39.676	2026-06-03 11:11:39.676
\.


--
-- Data for Name: MaintenanceLog; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."MaintenanceLog" (id, "extinguisherId", "inspectorId", "actionTaken", "maintenanceDate", "issuesIdentified", "notesAndRecommendations", "createdAt") FROM stdin;
bbf10654-1489-4aad-b4a6-416bd7350ec3	86f058dc-f67b-4099-9da5-b75e9125ee71	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Pressure gauge replaced and unit fully recharged	2026-05-29 07:31:15.024	Low pressure reading detected during routine check	Recommend quarterly pressure monitoring for server room units	2026-06-03 07:31:15.025
e73030c0-3646-4a8f-88c9-bc78d9e79ca3	b970e7c4-e7bf-4f91-b078-c9e18993e397	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	Annual inspection completed, safety pin and nozzle replaced	2026-05-14 07:31:15.024	Safety pin corroded, nozzle partially blocked	Unit is expired and should be replaced immediately	2026-06-03 07:31:15.026
35d04971-6d4d-483c-8825-61f31dc0bdf1	c6f46845-5f21-4711-a3fb-49de7705e211	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Monthly visual inspection completed	2026-04-29 07:31:15.024	\N	Unit in excellent condition, no action required	2026-06-03 07:31:15.027
5472ef8f-d8fc-4025-91e8-6c665013eb1f	86f058dc-f67b-4099-9da5-b75e9125ee71	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Pressure gauge replaced and unit fully recharged	2026-05-29 07:40:29.434	Low pressure reading detected during routine check	Recommend quarterly pressure monitoring for server room units	2026-06-03 07:40:29.435
b658b876-3411-4d72-a923-0b656b1aec2f	b970e7c4-e7bf-4f91-b078-c9e18993e397	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	Annual inspection completed, safety pin and nozzle replaced	2026-05-14 07:40:29.434	Safety pin corroded, nozzle partially blocked	Unit is expired and should be replaced immediately	2026-06-03 07:40:29.437
b721320f-e5f2-4129-a9b9-e110fad5e9a8	c6f46845-5f21-4711-a3fb-49de7705e211	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Monthly visual inspection completed	2026-04-29 07:40:29.434	\N	Unit in excellent condition, no action required	2026-06-03 07:40:29.438
30563045-4ae7-4267-bacb-a32625dad5aa	86f058dc-f67b-4099-9da5-b75e9125ee71	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Pressure gauge replaced and unit fully recharged	2026-05-29 09:01:33.34	Low pressure reading detected during routine check	Recommend quarterly pressure monitoring for server room units	2026-06-03 09:01:33.341
34801eed-f994-4fe1-aa71-bd0a8fa6de92	b970e7c4-e7bf-4f91-b078-c9e18993e397	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	Annual inspection completed, safety pin and nozzle replaced	2026-05-14 09:01:33.34	Safety pin corroded, nozzle partially blocked	Unit is expired and should be replaced immediately	2026-06-03 09:01:33.345
2c18e169-a375-48b0-a895-6a6ac9d691d2	c6f46845-5f21-4711-a3fb-49de7705e211	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Monthly visual inspection completed	2026-04-29 09:01:33.34	\N	Unit in excellent condition, no action required	2026-06-03 09:01:33.346
56db0716-b787-4c7d-a32c-583d262eac28	36f9ad6f-4158-49bc-8ac2-c69d24b2bd05	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Will be polished	2026-06-25 00:00:00	The color is catching rust	Make sure by 25th June will have been already polished in a bright red	2026-06-03 09:27:24.778
98fca8d6-aa92-4a9b-be78-e31e39acccd7	86f058dc-f67b-4099-9da5-b75e9125ee71	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Pressure gauge replaced and unit fully recharged	2026-05-29 10:41:37.523	Low pressure reading detected during routine check	Recommend quarterly pressure monitoring for server room units	2026-06-03 10:41:37.524
7bb08bc6-7d13-41e7-b744-0788c22affb4	b970e7c4-e7bf-4f91-b078-c9e18993e397	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	Annual inspection completed, safety pin and nozzle replaced	2026-05-14 10:41:37.523	Safety pin corroded, nozzle partially blocked	Unit is expired and should be replaced immediately	2026-06-03 10:41:37.526
cfdfe881-c46c-4e28-baf6-e01cbaf91c08	c6f46845-5f21-4711-a3fb-49de7705e211	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Monthly visual inspection completed	2026-04-29 10:41:37.523	\N	Unit in excellent condition, no action required	2026-06-03 10:41:37.527
b5e2caa4-49d8-4f20-9d2e-a257b305fa21	86f058dc-f67b-4099-9da5-b75e9125ee71	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Pressure gauge replaced and unit fully recharged	2026-05-29 10:42:23.063	Low pressure reading detected during routine check	Recommend quarterly pressure monitoring for server room units	2026-06-03 10:42:23.065
b544b9b4-43f6-4900-bebc-c0ae57fcb140	b970e7c4-e7bf-4f91-b078-c9e18993e397	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	Annual inspection completed, safety pin and nozzle replaced	2026-05-14 10:42:23.063	Safety pin corroded, nozzle partially blocked	Unit is expired and should be replaced immediately	2026-06-03 10:42:23.067
9faa8a3a-c985-4409-804f-7f9107533413	c6f46845-5f21-4711-a3fb-49de7705e211	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Monthly visual inspection completed	2026-04-29 10:42:23.063	\N	Unit in excellent condition, no action required	2026-06-03 10:42:23.069
bbfe9a9a-9b61-40e8-8687-b2d3047c9716	86f058dc-f67b-4099-9da5-b75e9125ee71	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Pressure gauge replaced and unit fully recharged	2026-05-29 10:43:02.947	Low pressure reading detected during routine check	Recommend quarterly pressure monitoring for server room units	2026-06-03 10:43:02.948
361c8ab5-72da-487f-9406-6e9bd68c25d0	b970e7c4-e7bf-4f91-b078-c9e18993e397	e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	Annual inspection completed, safety pin and nozzle replaced	2026-05-14 10:43:02.947	Safety pin corroded, nozzle partially blocked	Unit is expired and should be replaced immediately	2026-06-03 10:43:02.95
b853c624-b05c-4986-9e88-d784ade59d56	c6f46845-5f21-4711-a3fb-49de7705e211	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	Monthly visual inspection completed	2026-04-29 10:43:02.947	\N	Unit in excellent condition, no action required	2026-06-03 10:43:02.951
\.


--
-- Data for Name: Notification; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Notification" (id, "userId", type, message, read, "createdAt") FROM stdin;
d001da53-f11f-4c23-8873-dd70d1ebf53a	730b059f-1998-4ced-898f-b3454c2920d0	EXTINGUISHER_EXPIRED	Fire extinguisher FE-RW-2024-002 at Building A — Floor 2 has expired	f	2026-06-03 07:31:15.028
badfe161-28ec-476f-a16e-3759ad76862f	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_OVERDUE	Inspection for FE-RW-2024-002 is overdue	f	2026-06-03 07:31:15.028
4a03a5e4-ef0f-4192-b2eb-557c726464e0	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	INSPECTION_ASSIGNED	You have been assigned an inspection for FE-RW-2024-001 next week at 09:00	f	2026-06-03 07:31:15.028
9b31d14d-50bf-4169-b1fd-080a9a603f60	730b059f-1998-4ced-898f-b3454c2920d0	EXTINGUISHER_EXPIRED	Fire extinguisher FE-RW-2024-002 at Building A — Floor 2 has expired	f	2026-06-03 07:40:29.44
169596c4-2708-467c-af27-291b3f7d36b7	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_OVERDUE	Inspection for FE-RW-2024-002 is overdue	f	2026-06-03 07:40:29.44
387ede1f-b3f1-4e2e-9cd4-b8042e1f38a9	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	INSPECTION_ASSIGNED	You have been assigned an inspection for FE-RW-2024-001 next week at 09:00	f	2026-06-03 07:40:29.44
60764d4f-3843-4315-a006-4896761ea7ec	730b059f-1998-4ced-898f-b3454c2920d0	EXTINGUISHER_EXPIRED	Fire extinguisher FE-RW-2024-002 at Building A — Floor 2 has expired	f	2026-06-03 09:01:33.349
edae53d9-8ddc-4e7f-bfda-069e9b7600d4	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_OVERDUE	Inspection for FE-RW-2024-002 is overdue	f	2026-06-03 09:01:33.349
338beab8-188f-44eb-b956-e02ebf2bd422	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	INSPECTION_ASSIGNED	You have been assigned an inspection for FE-RW-2024-001 next week at 09:00	f	2026-06-03 09:01:33.349
7cd55bac-af65-4692-8c60-ff063e0617be	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_SCHEDULED	Inspection scheduled for FE-RWA-2025-099 on 2026-06-03 at 14:00	f	2026-06-03 09:25:59.702
274c220b-ec23-442a-9a55-f68793d325b2	730b059f-1998-4ced-898f-b3454c2920d0	MAINTENANCE_LOGGED	Maintenance logged for FE-RWA-2025-099: Will be polished	f	2026-06-03 09:27:24.827
a3c31e55-82eb-401d-91bb-cd704f430afd	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_SCHEDULED	Inspection scheduled for FE-RWA-2025-099 on 2026-06-06 at 11:00	f	2026-06-03 10:32:50.753
a1c17753-4664-478a-9932-739fd71e673d	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_SCHEDULED	Inspection scheduled for FE-RWA-2025-099 on 2026-06-06 at 11:00	f	2026-06-03 10:40:40.931
c566d0ac-f279-4043-ba75-c95aac67f2cf	730b059f-1998-4ced-898f-b3454c2920d0	EXTINGUISHER_EXPIRED	Fire extinguisher FE-RW-2024-002 at Building A — Floor 2 has expired	f	2026-06-03 10:41:37.528
13fedd7e-e979-4dca-bc85-693c072dcd49	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_OVERDUE	Inspection for FE-RW-2024-002 is overdue	f	2026-06-03 10:41:37.528
09e43850-ca2e-4bd0-904a-f0886da971fb	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	INSPECTION_ASSIGNED	You have been assigned an inspection for FE-RW-2024-001 next week at 09:00	f	2026-06-03 10:41:37.528
4e7f4117-0e50-4fe2-a0ab-3417ddd8df36	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_SCHEDULED	Inspection scheduled for FE-RWA-2025-099 on 2026-06-06 at 11:00	f	2026-06-03 10:41:45.962
f2831a60-53f8-4231-b5f3-619c5621fd35	730b059f-1998-4ced-898f-b3454c2920d0	EXTINGUISHER_EXPIRED	Fire extinguisher FE-RW-2024-002 at Building A — Floor 2 has expired	f	2026-06-03 10:42:23.07
31f6c99c-34f4-4f86-a454-d471d2714a96	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_OVERDUE	Inspection for FE-RW-2024-002 is overdue	f	2026-06-03 10:42:23.07
6f574a76-8d51-4a88-b605-d7b8da69a70a	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	INSPECTION_ASSIGNED	You have been assigned an inspection for FE-RW-2024-001 next week at 09:00	f	2026-06-03 10:42:23.07
28e41ca7-4f6c-4087-a98f-5002635a3bc5	730b059f-1998-4ced-898f-b3454c2920d0	EXTINGUISHER_EXPIRED	Fire extinguisher FE-RW-2024-002 at Building A — Floor 2 has expired	f	2026-06-03 10:43:02.952
3e14d913-7001-46d8-af71-50713cfefa92	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_OVERDUE	Inspection for FE-RW-2024-002 is overdue	f	2026-06-03 10:43:02.952
31a06ef8-0fb4-469f-8624-843e1c9c6728	0be9a5cc-d21a-4769-89d7-ac6a78ac6847	INSPECTION_ASSIGNED	You have been assigned an inspection for FE-RW-2024-001 next week at 09:00	f	2026-06-03 10:43:02.952
bc1c885c-7899-4847-9607-1b011246615a	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_SCHEDULED	Inspection scheduled for FE-RW-2024-007 on 2026-06-04 at 15:00	f	2026-06-03 11:01:25.708
1df93b0f-b9c4-4ae3-87b0-7c8e98bbbedd	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_SCHEDULED	Inspection scheduled for FE-RWA-2025-099 on 2026-06-06 at 11:00	f	2026-06-03 11:08:20.606
bb7e1a28-acb5-4ca4-94a8-06b6eedef6f2	730b059f-1998-4ced-898f-b3454c2920d0	INSPECTION_SCHEDULED	Inspection scheduled for FE-RWA-2025-099 on 2026-06-06 at 11:00	f	2026-06-03 11:11:39.714
\.


--
-- Data for Name: PasswordResetToken; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."PasswordResetToken" (id, token, "userId", "expiresAt", used) FROM stdin;
2b6b0fc7-889d-43e5-9be8-79eb9a7204db	35d5bfe30f32dc1eee982d923dd31ce4a9e6d2c83c91d53e909abeb125617444	2de15571-b422-4c24-921b-a7549080d637	2026-06-03 11:18:00.819	t
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."User" (id, "firstName", "lastName", email, "passwordHash", role, enabled, "emailVerified", "verificationToken", "verificationTokenExpiry", "createdAt", "updatedAt") FROM stdin;
4708c046-ea27-4392-ab4e-fc971913b063	Test	User	testuser731782485@example.com	$2a$12$lU7P962vNfPyizruoo5.vO3UOG8dZSfE07ZtboBfmQeRioAmNUPmK	USER	t	f	130f912a40741ebf3a02d5802cdc7869e492f8808ca2f35967d7f405a65b83ea	2026-06-04 08:01:42.448	2026-06-03 08:01:42.72	2026-06-03 08:01:42.72
0a0854c8-d48b-40e9-b045-d581145defa8	Test	User	test1780480622202@test.com	$2a$12$Cp5O6kaKlpPiD/DDd828CugA5bWafUan6439QgN7h9TnyToAhoovG	USER	t	f	4c48e473ec715af8e647ee80f066eb07038e65e645255f0bb9f1d90749cfb590	2026-06-04 09:57:02.209	2026-06-03 09:57:03.652	2026-06-03 09:57:03.652
bd6f637f-3701-4b21-b2ea-71e353eda6fb	Umurungi	Olga	umurungiolga12@gmail.com	$2a$12$CCGyLu4bDjqdqqkJwrJdA.Lu/H//SW9RHtP5H1SZAbotOP9M8l/oS	USER	t	f	d8ddd13bee456f754c703ec7c85378479524352331419f70fdc33e454159896d	2026-06-04 09:58:38.923	2026-06-03 09:58:39.318	2026-06-03 09:58:39.318
0c08406e-ae26-4161-827e-94d6efe09ac3	New	Inspector	newinspector1800134312@tzw.ltd	$2a$12$ysRGmBhtImVNIJZVZVwzbePRBHk/eQTn0YUUrmTy0uSAlewoxndRO	INSPECTOR	t	t	\N	\N	2026-06-03 08:26:29.337	2026-06-03 08:26:29.337
abfdce71-7098-4376-a9e7-fe21cd80c75e	Bagabo	Bonny	bagabo448@gmail.com	$2a$12$Mt5Og7Atz9BEKqKEC.WoJO0ilJFOequXwubkMiuE.aYmAS4bLxVye	INSPECTOR	t	t	\N	\N	2026-06-03 08:29:17.393	2026-06-03 08:29:17.393
0ba20e4a-5aa3-4dad-873b-1720c31ec49d	Test	User	test1780480741592@test.com	$2a$12$Us9BleteW6H/HghI3bfDfuo1Fjg/FhQ5Z8lwRiquCHfUJz8uIYN4.	USER	t	f	3c2c1564f7b7bdf4a2c5eceb46211f8f5a4756542e3c34c2d2ae58b1bf5d7d20	2026-06-04 09:59:01.599	2026-06-03 09:59:01.968	2026-06-03 09:59:01.968
730b059f-1998-4ced-898f-b3454c2920d0	System	Administrator	admin@tzw.ltd	$2a$12$Nhff5fYGgmMRESbQj3qqzuXUmBOhPYFS4vzZP2p2sL6KIolTYzr6K	ADMIN	t	t	\N	\N	2026-06-03 07:31:14.993	2026-06-03 10:43:02.875
fe025e93-2517-42ce-9e44-d18aae57014a	Nibishaka	Raphael	raphaelnibishaka@gmail.com	$2a$12$mrJzrcTpRZoO2YlcYaKMC.DNYl9jrnevLnrEq9nJ0FaC1sJJMBG9S	USER	t	f	b67441ca81bab97dbd4dfffef8acd7a7e8b02afc6e4bcb87f40c1cc9e04df99b	2026-06-04 10:16:33.384	2026-06-03 10:16:33.768	2026-06-03 10:16:33.768
2de15571-b422-4c24-921b-a7549080d637	Nyirabisabo	Nyirabisabo	nyirabisabo89@gmail.com	$2a$12$u3dW5X0q2r6TSlIhBUJ.ruJeIdo/OMKNF78RNqc4iVAEHMCBG5YPK	USER	t	t	2325c9018ec61cb8e418fe93872fd20966a12a7635463c0b5076c7b4c357208a	2026-06-04 09:53:10.012	2026-06-03 09:53:10.426	2026-06-03 10:18:40.809
80433511-5188-43dd-9e2b-55f17f5c331a	Isimbi	Hyguette	isimbihyguette07@gmail.com	$2a$12$//EOZDCutfB0VbzH7j0MLuZgfTU1NnLEHTehSgBCSZDwjTRWYjBru	USER	t	t	60545e642f45630b67bbd3ed4ddf6e9e60c1503c68b0c4d5c919a54cc7099c6d	2026-06-04 09:50:09.872	2026-06-03 09:50:10.255	2026-06-03 09:53:12.294
0be9a5cc-d21a-4769-89d7-ac6a78ac6847	James	Mukamana	inspector@tzw.ltd	$2a$12$Nhff5fYGgmMRESbQj3qqzuXUmBOhPYFS4vzZP2p2sL6KIolTYzr6K	INSPECTOR	t	t	\N	\N	2026-06-03 07:31:14.999	2026-06-03 10:43:02.919
20f03325-5ca6-4caa-8732-3ac28bf8093c	Test	User	test1780482767318@test.com	$2a$12$4GcgAEFMJOow7RD4LAcWX.Rs7f/Vd8UzR/8cA6LXrFvTTKcgrwZg2	USER	t	f	1c55cc353f2da60f3483ec56f45aa81c8ea47171481ed9b0843e692a43578ded	2026-06-04 10:32:47.324	2026-06-03 10:32:47.545	2026-06-03 10:32:47.545
c070d758-3367-4e5a-9669-27606181113a	Isimbi	Hyguette	isimbihyguette24@gmail.com	$2a$12$knhciMhcTdPLFOiEikJTXOlj53QbvEXfSS.Mau.aFVwghMVlyEf82	USER	t	f	c8008fc9915403b25829ac9aefc5c47cb69f31dc1ebda026e63aa6b39aa789f4	2026-06-04 09:56:03.113	2026-06-03 09:56:03.49	2026-06-03 09:56:03.49
e1cf5023-6ea6-4b15-b3e9-7991d3157eb3	Grace	Uwimana	grace@tzw.ltd	$2a$12$Nhff5fYGgmMRESbQj3qqzuXUmBOhPYFS4vzZP2p2sL6KIolTYzr6K	INSPECTOR	t	t	\N	\N	2026-06-03 07:31:15	2026-06-03 10:43:02.92
31dfb208-0b54-4a51-a0e0-d5bc0b78bd83	Kevine	Uwase	user@tzw.ltd	$2a$12$Nhff5fYGgmMRESbQj3qqzuXUmBOhPYFS4vzZP2p2sL6KIolTYzr6K	USER	t	t	\N	\N	2026-06-03 07:31:15.002	2026-06-03 10:43:02.921
7d8c450e-c911-4a5b-aa24-0111851da6ed	Test	User	test1780483237020@test.com	$2a$12$uECpxBxSXDxiiZOKR2XWs.ZG./27HRlZyYVmw.U57A5K5xyrvhaSC	USER	t	f	39d8ef8071ad805f5689486836ce3756dfcb631fa1e50ef1062cc159c7fab23b	2026-06-04 10:40:37.025	2026-06-03 10:40:37.228	2026-06-03 10:40:37.228
c6ec1d22-652b-471a-aa9d-adc34807517f	Test	User	test1780484895558@test.com	$2a$12$NmUC0u49g4xwOlRPYOvpyek/RVEzm0h5qHuj6L04q4XLjydbTtn/q	USER	t	f	6c5219d40528e906be70ac5c4cd6fb35cebe3ce0a0751312daa8eb32b477086e	2026-06-04 11:08:15.563	2026-06-03 11:08:15.783	2026-06-03 11:08:15.783
c68fba46-26ee-46ed-a670-f1c164e832bd	Test	User	test1780485095646@test.com	$2a$12$uga9gGtoqX09YOEMrn.TDO3ZwAm/UU14fAeu.P9O1batdVG9x9rDK	USER	t	f	2025a8bdfd203de33c18a420ba27ab2a66c9611d0bb913301d79e38b6762d895	2026-06-04 11:11:35.658	2026-06-03 11:11:36.003	2026-06-03 11:11:36.003
8949ad74-96e5-4ecc-a7c1-c0960413e356	Test	User	test1780483302504@test.com	$2a$12$IIuWx.FyO8hrzfjAcdr/Ru21lLplp6ZARYa5MvH4blvPx2qfvtm3q	USER	t	f	49330052c9816920de939c10a1676a0d9eb1d3bd92096b5428fc6a829e5e51b4	2026-06-04 10:41:42.51	2026-06-03 10:41:42.722	2026-06-03 10:41:42.722
\.


--
-- Name: FireExtinguisher FireExtinguisher_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."FireExtinguisher"
    ADD CONSTRAINT "FireExtinguisher_pkey" PRIMARY KEY (id);


--
-- Name: Inspection Inspection_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Inspection"
    ADD CONSTRAINT "Inspection_pkey" PRIMARY KEY (id);


--
-- Name: MaintenanceLog MaintenanceLog_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."MaintenanceLog"
    ADD CONSTRAINT "MaintenanceLog_pkey" PRIMARY KEY (id);


--
-- Name: Notification Notification_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_pkey" PRIMARY KEY (id);


--
-- Name: PasswordResetToken PasswordResetToken_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PasswordResetToken"
    ADD CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: FireExtinguisher_serialNumber_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "FireExtinguisher_serialNumber_key" ON public."FireExtinguisher" USING btree ("serialNumber");


--
-- Name: PasswordResetToken_token_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "PasswordResetToken_token_key" ON public."PasswordResetToken" USING btree (token);


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: Inspection Inspection_extinguisherId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Inspection"
    ADD CONSTRAINT "Inspection_extinguisherId_fkey" FOREIGN KEY ("extinguisherId") REFERENCES public."FireExtinguisher"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Inspection Inspection_inspectorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Inspection"
    ADD CONSTRAINT "Inspection_inspectorId_fkey" FOREIGN KEY ("inspectorId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Inspection Inspection_scheduledById_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Inspection"
    ADD CONSTRAINT "Inspection_scheduledById_fkey" FOREIGN KEY ("scheduledById") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: MaintenanceLog MaintenanceLog_extinguisherId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."MaintenanceLog"
    ADD CONSTRAINT "MaintenanceLog_extinguisherId_fkey" FOREIGN KEY ("extinguisherId") REFERENCES public."FireExtinguisher"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: MaintenanceLog MaintenanceLog_inspectorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."MaintenanceLog"
    ADD CONSTRAINT "MaintenanceLog_inspectorId_fkey" FOREIGN KEY ("inspectorId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Notification Notification_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: PasswordResetToken PasswordResetToken_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."PasswordResetToken"
    ADD CONSTRAINT "PasswordResetToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: postgres
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict 5Yo8FOAhp0oFXFCS1XhwbshZFaX0NoA0Lq03lh3gfPSTpRxjht1WIlSPMaZibX7

