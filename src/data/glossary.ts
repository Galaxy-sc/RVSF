export const GLOSSARY = {
  actuatorPathway: { term: "Actuator pathway", definition: "A concrete chain from the compromised component to something that moves or applies force: motors, joints, grippers, tools." },
  independentSafety: { term: "Independent safety system", definition: "A protection that keeps working when the compromised software is hostile, such as a separate safety controller or hardware limit. An ordinary software setting is not independent." },
  middleware: { term: "Middleware", definition: "The messaging layer between robot software components, such as ROS 2 over DDS, or Zenoh." },
  estop: { term: "Emergency stop", definition: "A manually actuated function that stops hazardous motion, overriding normal control." },
  propagation: { term: "Propagation path", definition: "A demonstrated or plausible way for the compromise to reach other robots, such as a fleet manager, shared credentials or an update channel." },
  interlock: { term: "Safety interlock", definition: "A device that prevents hazardous operation while a condition is unmet, such as an open cell door." },
  confidence: { term: "Assessment confidence", definition: "How well the assessment is supported by evidence. It does not change the score." },
} as const;
export type TermId = keyof typeof GLOSSARY;
