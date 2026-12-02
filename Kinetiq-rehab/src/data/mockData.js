export const MOCK_EXERCISES = [
  {
    id: "e1",
    name: "Knee Extension",
    category: "Knee",
    sets: 3,
    reps: 12,
    targetAngleMin: 0,
    targetAngleMax: 180,
    dueToday: true,
    description:
      "Knee extension strengthens the quadriceps muscle group and restores full range of motion after knee surgery or injury. It is one of the most commonly prescribed exercises following ACL reconstruction and total knee replacement.",
    instructions: [
      "Sit upright on a chair with your back supported and feet flat on the floor.",
      "Slowly straighten your right leg until it is fully extended, or as far as comfortable.",
      "Hold the extended position for 2 seconds, keeping your thigh on the seat.",
      "Slowly lower your foot back to the starting position over 3 seconds.",
      "Complete all repetitions on one leg before switching.",
    ],
    tips: [
      "Keep the movement slow and controlled — avoid swinging your leg.",
      "Stop if you feel sharp pain in the knee joint.",
      "Ensure your camera can see your full leg from hip to ankle.",
    ],
    targetJoint: "Knee",
    image: null,
    feedbackTemplates: {
      good: "Good range of motion. Your knee reached the target extension angle.",
      partial: "Your knee did not fully extend. Try to straighten your leg a little further on the next repetition.",
      incomplete: "Repetition not completed. Ensure you return your leg fully to the starting position.",
    },
  },
  {
    id: "e2",
    name: "Hip Abduction",
    category: "Hip",
    sets: 3,
    reps: 10,
    targetAngleMin: 20,
    targetAngleMax: 45,
    dueToday: true,
    description:
      "Hip abduction exercises strengthen the gluteus medius and hip stabiliser muscles. They are commonly prescribed after hip surgery, for IT band syndrome, and to improve lower-limb alignment during walking and running.",
    instructions: [
      "Stand upright next to a wall or chair for balance support.",
      "Keep your standing leg slightly bent and your core engaged.",
      "Slowly lift your right leg out to the side, keeping your toes pointing forward.",
      "Raise your leg to the prescribed angle range — do not tilt your pelvis.",
      "Hold for 1 second at the top, then slowly lower your leg back down.",
    ],
    tips: [
      "Keep your upper body upright — avoid leaning to the side.",
      "The movement should come from your hip, not your waist.",
      "Position your camera to the side so your full leg is visible.",
    ],
    targetJoint: "Hip",
    image: null,
    feedbackTemplates: {
      good: "Good hip abduction. Your leg reached the target range.",
      partial: "Your leg did not reach the target angle. Try to lift a little higher while keeping your pelvis level.",
      incomplete: "Repetition not counted. Ensure you return your leg fully to the starting position.",
    },
  },
  {
    id: "e3",
    name: "Shoulder Flexion",
    category: "Shoulder",
    sets: 2,
    reps: 15,
    targetAngleMin: 0,
    targetAngleMax: 160,
    dueToday: false,
    description:
      "Shoulder flexion exercises restore overhead range of motion and strengthen the anterior deltoid and rotator cuff. They are frequently prescribed after rotator cuff repair, shoulder impingement treatment, and post-fracture rehabilitation.",
    instructions: [
      "Stand or sit upright with your arm resting at your side.",
      "Keep your elbow straight and your palm facing inward.",
      "Slowly raise your arm forward and upward in a smooth arc.",
      "Lift to the prescribed angle or as high as comfortable without shrugging.",
      "Hold for 1 second, then slowly lower your arm back to your side.",
    ],
    tips: [
      "Avoid shrugging your shoulder as you lift — keep it relaxed.",
      "Move slowly and smoothly in both directions.",
      "Position your camera to the side so your arm movement is clearly visible.",
    ],
    targetJoint: "Shoulder",
    image: null,
    feedbackTemplates: {
      good: "Good shoulder flexion. Your arm reached the target range.",
      partial: "Your arm did not reach the full target angle. Try to lift a little higher on the next repetition.",
      incomplete: "Repetition not counted. Return your arm fully to your side before starting the next repetition.",
    },
  },
  {
    id: "e4",
    name: "Ankle Dorsiflexion",
    category: "Ankle",
    sets: 3,
    reps: 20,
    targetAngleMin: 10,
    targetAngleMax: 30,
    dueToday: false,
    description:
      "Ankle dorsiflexion exercises improve the upward range of motion of the ankle joint. They are prescribed after ankle sprains, Achilles tendon repair, and lower-limb fractures to restore normal walking mechanics.",
    instructions: [
      "Sit on a chair with your foot flat on the floor.",
      "Keeping your heel on the ground, slowly pull your toes and foot upward toward your shin.",
      "Hold the raised position for 2 seconds.",
      "Slowly lower your foot back to the flat position.",
      "Repeat for the prescribed number of repetitions.",
    ],
    tips: [
      "Keep your heel in contact with the floor throughout the movement.",
      "The movement should be slow and controlled.",
      "Position your camera to the side so your ankle and foot are clearly visible.",
    ],
    targetJoint: "Ankle",
    image: null,
    feedbackTemplates: {
      good: "Good dorsiflexion range. Your ankle reached the target angle.",
      partial: "Your ankle did not reach the full target range. Try to pull your foot a little higher on the next repetition.",
      incomplete: "Repetition not counted. Return your foot fully to the flat position before starting the next repetition.",
    },
  },
];

export const MOCK_SESSIONS = [
  { id: "s1", date: "2025-07-10", exercise: "Knee Extension", reps: 12, sets: 3, score: 88, duration: 420 },
  { id: "s2", date: "2025-07-09", exercise: "Hip Abduction", reps: 10, sets: 3, score: 74, duration: 380 },
  { id: "s3", date: "2025-07-08", exercise: "Knee Extension", reps: 11, sets: 3, score: 81, duration: 400 },
  { id: "s4", date: "2025-07-07", exercise: "Shoulder Flexion", reps: 15, sets: 2, score: 92, duration: 300 },
  { id: "s5", date: "2025-07-06", exercise: "Knee Extension", reps: 12, sets: 3, score: 79, duration: 415 },
];

export const MOCK_WEEKLY_PROGRESS = [
  { day: "Mon", score: 72 },
  { day: "Tue", score: 79 },
  { day: "Wed", score: 81 },
  { day: "Thu", score: 74 },
  { day: "Fri", score: 88 },
  { day: "Sat", score: 85 },
  { day: "Sun", score: 0 },
];

export const MOCK_APPOINTMENTS = [
  { id: "a1", date: "2025-07-15", time: "10:00", clinician: "Dr. Fatima Nkosi", type: "Review" },
  { id: "a2", date: "2025-07-22", time: "14:30", clinician: "Dr. Fatima Nkosi", type: "Follow-up" },
];

// Mock result passed via router state after a session ends
export const MOCK_SESSION_RESULT = {
  exerciseId: "e1",
  exerciseName: "Knee Extension",
  targetSets: 3,
  targetReps: 12,
  completedSets: 3,
  completedReps: 10,
  incompleteReps: 2,
  duration: 427,
  score: 83,
  status: "completed", // "completed" | "partial" | "stopped"
  feedbackItems: [
    { type: "good", text: "Good range of motion on 10 of 12 repetitions." },
    { type: "warn", text: "2 repetitions did not reach the full extension angle. Try to straighten your leg a little further." },
    { type: "info", text: "Movement speed was consistent throughout the session." },
  ],
};

export const MOCK_PATIENTS = [
  {
    id: "p1", name: "Amara Osei", age: 34, condition: "Post-ACL reconstruction",
    assignedExercises: ["e1", "e2"], lastSession: "2025-07-10", adherence: 87,
    sessions: MOCK_SESSIONS, weeklyProgress: MOCK_WEEKLY_PROGRESS,
  },
  {
    id: "p2", name: "Kofi Mensah", age: 28, condition: "Rotator cuff repair",
    assignedExercises: ["e3"], lastSession: "2025-07-09", adherence: 62,
    sessions: MOCK_SESSIONS.slice(0, 3), weeklyProgress: MOCK_WEEKLY_PROGRESS.map(d => ({ ...d, score: d.score - 10 })),
  },
  {
    id: "p3", name: "Zara Diallo", age: 52, condition: "Total knee replacement",
    assignedExercises: ["e1", "e4"], lastSession: "2025-07-08", adherence: 95,
    sessions: MOCK_SESSIONS.slice(0, 4), weeklyProgress: MOCK_WEEKLY_PROGRESS.map(d => ({ ...d, score: Math.min(100, d.score + 5) })),
  },
];
