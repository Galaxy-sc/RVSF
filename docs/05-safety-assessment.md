# Safety assessment

Safety Degradation measures the effect on protections, separately from the harm they guard against.

## Independent versus ordinary controls

A protection is independent when it still works if the compromised component is fully hostile. A speed limit held in a configuration file that the attacker can rewrite is a software restriction. A separate safety controller enforcing a speed limit, with no write path from the compromised host, is independent.

## Choosing a level

- **0**: no safety mechanism is affected.
- **1**: something is degraded, and independent protections are verified to remain effective.
- **2**: one or more safety functions are weakened.
- **3**: important mechanisms can be bypassed or disabled.
- **4**: essential protections can be compromised and no independent protection has been demonstrated to prevent the hazard.

Note the burden of proof at level 4: an unverified safety controller is not demonstrated protection.

RVSF is not a functional safety assessment and does not replace risk assessment under the robot or machinery safety standards that apply to a product.
