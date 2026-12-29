# Introduction

The Robotic Vulnerability Severity Framework (RVSF) assesses the severity and consequences of security vulnerabilities that affect robotic systems. It is an independent framework with its own method, scoring engine and data format. It is not a CVSS extension, plugin or integration.

**Status: version 0.1.0, provisional and experimental.** RVSF is not validated or standardized.

RVSF separates five questions that are easy to blur:

| ID | Dimension | Question |
|---|---|---|
| AF | Attack Feasibility | How hard is the exploitation path? |
| CI | Cybersecurity Impact | What is gained or broken digitally? |
| PI | Physical Impact | What credible physical consequence follows? |
| OI | Operational Impact | How badly is the mission or fleet disrupted? |
| SD | Safety Degradation | How far are protections weakened? |

A root shell on a small home robot with no route to its motors and unauthenticated motion commands on a humanoid can share a cybersecurity rating while differing completely in consequence.
