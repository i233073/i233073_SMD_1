import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    TextInput,
    Alert,
} from 'react-native';
import { LineChart, BarChart, ProgressChart } from 'react-native-chart-kit';

// MOCK DATA

const studentData = {
    name: 'Ali Ahmed',
    studentID: '2023-BS-001',
    email: 'ali.ahmed@university.edu.pk',
    mobile: '+92 300 1234567',
    address: 'Rawalpindi, Punjab',
    cgpa: 3.42,
    semester: 5,
};

const coursesData = [
    {
        id: 1,
        name: 'Software Engineering',
        attended: 17,
        totalClasses: 25,
        quizzes: [
            { obtained: 8, total: 10 },
            { obtained: 7, total: 10 },
            { obtained: 9, total: 10 },
        ],
        assignments: [{ obtained: 17, total: 20 }],
        sessional1: { obtained: 17, total: 20 },
        sessional2: { obtained: 18, total: 20 },
        final: { obtained: null, total: 40 },
        feedback: {
            submitted: true,
            read: true,
            responded: true,
            actionConfirmed: true,
            studentMessage: 'More practical examples would be helpful.',
            instructorResponse:
                'Thank you for the suggestion. We will include more practical examples in the remaining sessions.',
            rating: 4,
        },
    },
    {
        id: 2,
        name: 'Database Systems',
        attended: 15,
        totalClasses: 25,
        quizzes: [
            { obtained: 6, total: 10 },
            { obtained: 5, total: 10 },
        ],
        assignments: [
            { obtained: 14, total: 20 },
            { obtained: 13, total: 20 },
        ],
        sessional1: { obtained: 14, total: 20 },
        sessional2: { obtained: 15, total: 20 },
        final: { obtained: null, total: 40 },
        feedback: {
            submitted: true,
            read: true,
            responded: false,
            actionConfirmed: false,
            studentMessage: 'Assignment deadlines are too close together.',
            instructorResponse: null,
            rating: 3,
        },
    },
    {
        id: 3,
        name: 'Artificial Intelligence',
        attended: 22,
        totalClasses: 25,
        quizzes: [
            { obtained: 9, total: 10 },
            { obtained: 8, total: 10 },
            { obtained: 9, total: 10 },
        ],
        assignments: [{ obtained: 19, total: 20 }],
        sessional1: { obtained: 19, total: 20 },
        sessional2: { obtained: 20, total: 20 },
        final: { obtained: 30, total: 40 },
        feedback: {
            submitted: false,
            read: false,
            responded: false,
            actionConfirmed: false,
            studentMessage: null,
            instructorResponse: null,
            rating: null,
        },
    },
    {
        id: 4,
        name: 'Mobile Development',
        attended: 18,
        totalClasses: 25,
        quizzes: [
            { obtained: 7, total: 10 },
            { obtained: 8, total: 10 },
        ],
        assignments: [
            { obtained: 16, total: 20 },
            { obtained: 17, total: 20 },
        ],
        sessional1: { obtained: 16, total: 20 },
        sessional2: { obtained: 17, total: 20 },
        final: { obtained: null, total: 40 },
        feedback: {
            submitted: false,
            read: false,
            responded: false,
            actionConfirmed: false,
            studentMessage: null,
            instructorResponse: null,
            rating: null,
        },
    },
    {
        id: 5,
        name: 'Web Development',
        attended: 20,
        totalClasses: 25,
        quizzes: [
            { obtained: 8, total: 10 },
            { obtained: 9, total: 10 },
        ],
        assignments: [{ obtained: 18, total: 20 }],
        sessional1: { obtained: 18, total: 20 },
        sessional2: { obtained: 19, total: 20 },
        final: { obtained: null, total: 40 },
        feedback: {
            submitted: false,
            read: false,
            responded: false,
            actionConfirmed: false,
            studentMessage: null,
            instructorResponse: null,
            rating: null,
        },
    },
];

// CALCULATION FUNCTIONS

// Calculate attendance percentage
const calculateAttendance = (attended, totalClasses) => {
    if (totalClasses === 0) return 0;
    return (attended / totalClasses) * 100;
};

// Get attendance status
const getAttendanceStatus = (attendance, attended, totalClasses) => {
    const totalPossible = 31;
    const classesRemaining = totalPossible - totalClasses;

    if (totalClasses === totalPossible) {
        // All classes completed
        return attendance >= 80 ? 'SAFE' : 'DEBARRED';
    }

    if (attendance >= 80) {
        return 'SAFE';
    }

    // Check if recovery is possible
    const maxPossibleAttendance =
        ((attended + classesRemaining) / totalPossible) * 100;
    if (maxPossibleAttendance < 80) {
        return 'RECOVERY NOT POSSIBLE';
    }

    if (attendance < 70) {
        return 'CRITICAL';
    }

    return 'AT RISK';
};

// Calculate minimum classes needed to reach 80%
const calculateClassesNeeded = (attended, totalClasses) => {
    const totalPossible = 31;
    const classesRemaining = totalPossible - totalClasses;

    const needed = Math.ceil((0.8 * totalPossible - attended) / 0.2);

    if (needed <= 0) {
        return 0;
    }

    if (needed > classesRemaining) {
        return null; // Not possible
    }

    return needed;
};

// Check if you can skip next class
const checkNextClass = (attended, totalClasses) => {
    const totalPossible = 31;
    const classesRemaining = totalPossible - totalClasses;

    if (classesRemaining === 0) {
        return { attended, total: totalPossible };
    }

    const currentAttendance = (attended / totalClasses) * 100;
    const ifMissed = (attended / (totalClasses + 1)) * 100;
    const ifAttended = ((attended + 1) / (totalClasses + 1)) * 100;

    return {
        current: currentAttendance.toFixed(2),
        ifMissed: ifMissed.toFixed(2),
        ifAttended: ifAttended.toFixed(2),
        classesRemaining: classesRemaining - 1,
    };
};

// Calculate quiz absolute marks
const calculateQuizAbsolute = (quizzes) => {
    if (quizzes.length === 0) return 0;
    const totalObtained = quizzes.reduce((sum, q) => sum + q.obtained, 0);
    const totalMarks = quizzes.reduce((sum, q) => sum + q.total, 0);
    return (totalObtained / totalMarks) * 10;
};

// Calculate assignment absolute marks
const calculateAssignmentAbsolute = (assignments) => {
    if (assignments.length === 0) return 0;
    const totalObtained = assignments.reduce((sum, a) => sum + a.obtained, 0);
    const totalMarks = assignments.reduce((sum, a) => sum + a.total, 0);
    return (totalObtained / totalMarks) * 10;
};

// Calculate current absolute marks
const calculateCurrentAbsolute = (course) => {
    const quizAbsolute = calculateQuizAbsolute(course.quizzes);
    const assignmentAbsolute = calculateAssignmentAbsolute(course.assignments);
    const sessional1 = course.sessional1.obtained;
    const sessional2 = course.sessional2.obtained;
    const final = course.final.obtained == null ? 0 : course.final.obtained;

    return quizAbsolute + assignmentAbsolute + sessional1 + sessional2 + final;
};

// Calculate marks needed for grade
const calculateMarksNeeded = (currentAbsolute, targetGrade) => {
    let target;
    if (targetGrade === 'A+') target = 90;
    else if (targetGrade === 'A') target = 86;
    else if (targetGrade === 'B+') target = 82;
    else if (targetGrade === 'B') target = 78;
    else if (targetGrade === 'B-') target = 74;

    const needed = target - currentAbsolute;
    return needed > 0 ? needed : 0;
};

// Check if grade is achievable
const checkGradeAchievable = (currentAbsolute, targetGrade, course) => {
    let target;
    if (targetGrade === 'A+') target = 90;
    else if (targetGrade === 'A') target = 86;
    else if (targetGrade === 'B+') target = 82;
    else if (targetGrade === 'B') target = 78;
    else if (targetGrade === 'B-') target = 74;

    if (currentAbsolute >= target) {
        return 'achieved';
    }

    // Check if final exam is already completed
    const finalCompleted = course.final.obtained !== null;
    const remaining = finalCompleted ? 0 : 40;
    const maxPossible = currentAbsolute + remaining;

    if (maxPossible < target) {
        return 'notAchievable';
    }

    return 'achievable';
};

// Get most urgent course
const getMostUrgentCourse = (courses) => {
    return courses.reduce((most, course) => {
        const currentAttendance = calculateAttendance(
            course.attended,
            course.totalClasses
        );
        const currentAbsolute = calculateCurrentAbsolute(course);

        const mostAttendance = calculateAttendance(most.attended, most.totalClasses);
        const mostAbsolute = calculateCurrentAbsolute(most);

        const courseUrgency = currentAttendance + currentAbsolute;
        const mostUrgency = mostAttendance + mostAbsolute;

        return courseUrgency < mostUrgency ? course : most;
    });
};

// REUSABLE COMPONENTS

const Header = ({ title, subtitle }) => (
    <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>{title}</Text>
        {subtitle && <Text style={styles.headerSubtitle}>{subtitle}</Text>}
    </View>
);

const Card = ({ children, style }) => (
    <View style={[styles.card, style]}>{children}</View>
);

const AlertCard = ({ type, course, message, detail, icon }) => {
    const getAlertColor = () => {
        if (type === 'critical') return '#DC2626';
        if (type === 'warning') return '#F59E0B';
        if (type === 'success') return '#10B981';
        return '#3B82F6';
    };

    return (
        <Card style={[styles.alertCard, { borderLeftColor: getAlertColor() }]}>
            <Text style={styles.alertCourse}>{course}</Text>
            <Text style={styles.alertMessage}>{message}</Text>
            {detail && <Text style={styles.alertDetail}>{detail}</Text>}
        </Card>
    );
};

const CourseCard = ({ name, attendance, absolute, status }) => (
    <Card>
        <View style={styles.courseHeader}>
            <Text style={styles.courseName}>{name}</Text>
            <Text style={[styles.courseStatus, { color: getStatusColor(status) }]}>
                {status}
            </Text>
        </View>
        <View style={styles.courseStats}>
            <View style={styles.statItem}>
                <Text style={styles.statLabel}>Attendance</Text>
                <Text style={styles.statValue}>{attendance.toFixed(1)}%</Text>
            </View>
            <View style={styles.statItem}>
                <Text style={styles.statLabel}>Absolute Marks</Text>
                <Text style={styles.statValue}>{absolute.toFixed(1)}/100</Text>
            </View>
        </View>
    </Card>
);

const ProgressBar = ({ label, value, max, showLabel = true }) => {
    const percentage = (value / max) * 100;
    return (
        <View style={styles.progressContainer}>
            {showLabel && (
                <View style={styles.progressLabel}>
                    <Text style={styles.progressLabelText}>{label}</Text>
                    <Text style={styles.progressValue}>
                        {value}/{max}
                    </Text>
                </View>
            )}
            <View style={styles.progressBarBg}>
                <View
                    style={[styles.progressBarFill, { width: `${percentage}%` }]}
                />
            </View>
        </View>
    );
};

const Button = ({ title, onPress, style, variant = 'primary' }) => {
    const isSecondary = variant === 'secondary';
    return (
        <TouchableOpacity
            style={[
                styles.button,
                isSecondary ? styles.buttonSecondary : styles.buttonPrimary,
                style,
            ]}
            onPress={onPress}
        >
            <Text
                style={[
                    styles.buttonText,
                    isSecondary ? styles.buttonTextSecondary : styles.buttonTextPrimary,
                ]}
            >
                {title}
            </Text>
        </TouchableOpacity>
    );
};

const getStatusColor = (status) => {
    if (status === 'DEBARRED' || status === 'CRITICAL')
        return '#DC2626';
    if (status === 'AT RISK') return '#F59E0B';
    if (status === 'RECOVERY NOT POSSIBLE') return '#DC2626';
    return '#10B981';
};

// SCREENS

// HOME SCREEN
const HomeScreen = () => {
    const mostUrgent = getMostUrgentCourse(coursesData);
    const attendanceAlerts = coursesData.filter(
        (c) => calculateAttendance(c.attended, c.totalClasses) < 80
    );

    const feedbackUpdates = coursesData.filter(
        (c) => c.feedback.submitted && c.feedback.responded
    );

    return (
        <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
            {/* Student Info */}
            <Card>
                <Text style={styles.studentName}>{studentData.name}</Text>
                <Text style={styles.studentId}>ID: {studentData.studentID}</Text>
                <View style={styles.studentDetails}>
                    <View>
                        <Text style={styles.detailLabel}>Email</Text>
                        <Text style={styles.detailValue}>{studentData.email}</Text>
                    </View>
                    <View>
                        <Text style={styles.detailLabel}>CGPA</Text>
                        <Text style={styles.detailValue}>{studentData.cgpa}</Text>
                    </View>
                </View>
            </Card>

            {/* Academic Summary */}
            <Header title="Academic Summary" />
            <View style={styles.summaryRow}>
                <Card style={styles.summaryCard}>
                    <Text style={styles.summaryLabel}>Semester</Text>
                    <Text style={styles.summaryValue}>{studentData.semester}</Text>
                </Card>
                <Card style={styles.summaryCard}>
                    <Text style={styles.summaryLabel}>Active Courses</Text>
                    <Text style={styles.summaryValue}>{coursesData.length}</Text>
                </Card>
            </View>

            {/* What Needs Your Attention */}
            <Header title="What Needs Your Attention?" />

            {attendanceAlerts.length > 0 && (
                <>
                    <Text style={styles.sectionLabel}>Attendance Alerts</Text>
                    {attendanceAlerts.map((course) => {
                        const att = calculateAttendance(course.attended, course.totalClasses);
                        const status = getAttendanceStatus(
                            att,
                            course.attended,
                            course.totalClasses
                        );
                        return (
                            <AlertCard
                                key={course.id}
                                type={status === 'CRITICAL' ? 'critical' : 'warning'}
                                course={course.name}
                                message={`${att.toFixed(1)}% attendance`}
                                detail={`Below required 80% (${getStatusColor(status) ? status : ''})`}
                            />
                        );
                    })}
                </>
            )}

            {feedbackUpdates.length > 0 && (
                <>
                    <Text style={styles.sectionLabel}>Feedback Updates</Text>
                    {feedbackUpdates.map((course) => (
                        <AlertCard
                            key={`feedback-${course.id}`}
                            type="success"
                            course={course.name}
                            message="Instructor has responded"
                            detail="Your feedback was acknowledged"
                        />
                    ))}
                </>
            )}

            {attendanceAlerts.length === 0 && feedbackUpdates.length === 0 && (
                <Card>
                    <Text style={styles.emptyMessage}>
                        ✓ All systems nominal. Keep up the good work!
                    </Text>
                </Card>
            )}

            {/* Most Urgent */}
            <Header title="Most Urgent" />
            <Card style={styles.urgentCard}>
                <Text style={styles.urgentCourse}>{mostUrgent.name}</Text>
                <Text style={styles.urgentReason}>
                    Requires immediate attention due to attendance and marks
                </Text>
            </Card>
            {/* Extra spacing for bottom nav */}
            <View style={{ height: 80 }} />
        </ScrollView>
    );
};

// ATTENDANCE ANALYZER SCREEN
const AttendanceScreen = () => {
    const [selectedCourse, setSelectedCourse] = useState(coursesData[0]);
    const [showNextClassCheck, setShowNextClassCheck] = useState(false);

    const att = calculateAttendance(selectedCourse.attended, selectedCourse.totalClasses);
    const status = getAttendanceStatus(att, selectedCourse.attended, selectedCourse.totalClasses);
    const classesNeeded = calculateClassesNeeded(selectedCourse.attended, selectedCourse.totalClasses);
    const nextClassData = checkNextClass(selectedCourse.attended, selectedCourse.totalClasses);

    return (
        <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
            <Header title="Attendance Analyzer" subtitle="Is your attendance safe?" />

            {/* Course Selector */}
            <Text style={styles.sectionLabel}>Select Course</Text>
            <View style={styles.courseSelector}>
                {coursesData.map((course) => (
                    <TouchableOpacity
                        key={course.id}
                        style={[
                            styles.courseSelectorButton,
                            selectedCourse.id === course.id && styles.courseSelectorButtonActive,
                        ]}
                        onPress={() => {
                            setSelectedCourse(course);
                            setShowNextClassCheck(false);
                        }}
                    >
                        <Text
                            style={[
                                styles.courseSelectorText,
                                selectedCourse.id === course.id && styles.courseSelectorTextActive,
                            ]}
                        >
                            {course.name.split(' ')[0]}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Current Status */}
            <Header title="Current Status" />
            <Card>
                <Text style={styles.courseName}>{selectedCourse.name}</Text>
                <View style={styles.attendanceStats}>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Classes Conducted</Text>
                        <Text style={styles.statValue}>{selectedCourse.totalClasses}</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Classes Attended</Text>
                        <Text style={styles.statValue}>{selectedCourse.attended}</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>Classes Remaining</Text>
                        <Text style={styles.statValue}>{31 - selectedCourse.totalClasses}</Text>
                    </View>
                </View>

                <ProgressBar
                    label="Attendance"
                    value={selectedCourse.attended}
                    max={selectedCourse.totalClasses}
                    showLabel={false}
                />
                <Text style={styles.largePercentage}>{att.toFixed(2)}%</Text>
                <Text style={styles.requiredLabel}>Required: 80%</Text>

                <View style={styles.statusBox}>
                    <Text
                        style={[styles.statusText, { color: getStatusColor(status) }]}
                    >
                        {status}
                    </Text>
                </View>
            </Card>

            {/* Recovery Plan */}
            {status !== 'DEBARRED' && status !== 'RECOVERY NOT POSSIBLE' && (
                <>
                    <Header title="Recovery Plan" />
                    <Card>
                        {classesNeeded !== null && classesNeeded > 0 ? (
                            <>
                                <Text style={styles.recoveryText}>
                                    Attend the next <Text style={styles.recoveryBold}>{classesNeeded}</Text> classes
                                    {' '}consecutively to reach 80%.
                                </Text>
                                <Text style={styles.recoverySmall}>
                                    Formula: (attended + classes needed) / 31 ≥ 0.80
                                </Text>
                            </>
                        ) : (
                            <Text style={styles.recoveryText}>
                                You have already achieved 80% attendance. ✓
                            </Text>
                        )}
                    </Card>
                </>
            )}

            {status === 'RECOVERY NOT POSSIBLE' && (
                <>
                    <Header title="Recovery Status" />
                    <Card style={styles.impossibleCard}>
                        <Text style={styles.impossibleText}>
                            Recovery is no longer possible. Even with perfect attendance in
                            remaining classes, your final attendance will remain below 80%.
                        </Text>
                    </Card>
                </>
            )}

            {status === 'DEBARRED' && (
                <>
                    <Header title="Status" />
                    <Card style={styles.impossibleCard}>
                        <Text style={styles.impossibleText}>DEBARRED</Text>
                    </Card>
                </>
            )}

            {/* Check Next Class */}
            <Header title="Can I Skip the Next Class?" />
            <Card>
                <Button
                    title={showNextClassCheck ? 'Hide Analysis' : 'Check Next Class'}
                    onPress={() => setShowNextClassCheck(!showNextClassCheck)}
                    variant="secondary"
                />

                {showNextClassCheck && (
                    <View style={styles.nextClassAnalysis}>
                        <View style={styles.nextClassRow}>
                            <Text style={styles.nextClassLabel}>Current Attendance</Text>
                            <Text style={styles.nextClassValue}>{nextClassData.current}%</Text>
                        </View>
                        <View style={styles.nextClassRow}>
                            <Text style={styles.nextClassLabel}>If You Attend Next Class</Text>
                            <Text style={styles.nextClassValue}>{nextClassData.ifAttended}%</Text>
                        </View>
                        <View style={styles.nextClassRow}>
                            <Text style={styles.nextClassLabel}>If You Miss Next Class</Text>
                            <Text style={styles.nextClassValue}>{nextClassData.ifMissed}%</Text>
                        </View>

                        <View style={styles.nextClassRecommendation}>
                            {nextClassData.ifMissed >= 80 ? (
                                <Text style={styles.recGreen}>
                                    You can skip one class without falling below 80%.
                                </Text>
                            ) : (
                                <Text style={styles.recRed}>
                                    Attend the next class to stay safe.
                                </Text>
                            )}
                        </View>
                    </View>
                )}
            </Card>
            <View style={{ height: 80 }} />
        </ScrollView>
    );
};

//marksScreen
const MarksScreen = () => {
    const [selectedCourse, setSelectedCourse] = useState(coursesData[0]);

    const quizAbsolute = calculateQuizAbsolute(selectedCourse.quizzes);
    const assignmentAbsolute = calculateAssignmentAbsolute(
        selectedCourse.assignments
    );
    const current = calculateCurrentAbsolute(selectedCourse);
    const needed_A = calculateMarksNeeded(current, 'A');
    const needed_A_Plus = calculateMarksNeeded(current, 'A+');
    const needed_B_Plus = calculateMarksNeeded(current, 'B+');
    const needed_B = calculateMarksNeeded(current, 'B');
    const needed_B_Minus = calculateMarksNeeded(current, 'B-');
    const achievable_A = checkGradeAchievable(current, 'A', selectedCourse);
    const achievable_A_Plus = checkGradeAchievable(current, 'A+', selectedCourse);
    const achievable_B_Plus = checkGradeAchievable(current, 'B+', selectedCourse);
    const achievable_B = checkGradeAchievable(current, 'B', selectedCourse);
    const achievable_B_Minus = checkGradeAchievable(current, 'B-', selectedCourse);

    return (
        <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
            <Header
                title="Marks & Grade Analyzer"
                subtitle="What do you need for your target grade?"
            />

            {/* Course Selector */}
            <Text style={styles.sectionLabel}>Select Course</Text>
            <View style={styles.courseSelector}>
                {coursesData.map((course) => (
                    <TouchableOpacity
                        key={course.id}
                        style={[
                            styles.courseSelectorButton,
                            selectedCourse.id === course.id &&
                            styles.courseSelectorButtonActive,
                        ]}
                        onPress={() => setSelectedCourse(course)}
                    >
                        <Text
                            style={[
                                styles.courseSelectorText,
                                selectedCourse.id === course.id &&
                                styles.courseSelectorTextActive,
                            ]}
                        >
                            {course.name.split(' ')[0]}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Assessment Breakdown */}
            <Header title="Assessment Breakdown" />
            <Card>
                <ProgressBar
                    label="Quizzes (Total 10)"
                    value={quizAbsolute}
                    max={10}
                />
                <ProgressBar
                    label="Assignments (Total 10)"
                    value={assignmentAbsolute}
                    max={10}
                />
                <ProgressBar
                    label="Sessional 1 (Total 20)"
                    value={selectedCourse.sessional1.obtained}
                    max={20}
                />
                <ProgressBar
                    label="Sessional 2 (Total 20)"
                    value={selectedCourse.sessional2.obtained}
                    max={20}
                />
                <View style={styles.finalExamBox}>
                    <Text style={styles.progressLabelText}>Final Exam (Total 40)</Text>
                    <Text style={styles.progressValue}>
                        {selectedCourse.final.obtained ?? '--'} / 40
                    </Text>
                </View>
            </Card>

            {/* Current Total */}
            <Card style={styles.totalCard}>
                <Text style={styles.totalLabel}>Current Absolute Marks</Text>
                <Text style={styles.totalValue}>{current.toFixed(1)}/100</Text>
            </Card>

            {/* Grade Requirements */}
            <Header title="Grade Requirements" />

            {/* Grade B- */}
            <Card>
                <Text style={styles.gradeTitle}>Grade B-</Text>
                <Text style={styles.gradeRequired}>Requires: 74 Absolute</Text>

                {achievable_B_Minus === 'achieved' ? (
                    <View style={styles.achievedBox}>
                        <Text style={styles.achievedText}>✓ B- Grade Already Achieved</Text>
                    </View>
                ) : achievable_B_Minus === 'achievable' ? (
                    <View style={styles.achievableBox}>
                        <Text style={styles.achievableText}>
                            You need <Text style={styles.achievableBold}>{needed_B_Minus.toFixed(1)}/40</Text> in the final exam.
                        </Text>
                    </View>
                ) : (
                    <View style={styles.notAchievableBox}>
                        <Text style={styles.notAchievableText}>
                            B- is no longer achievable (would need {needed_B_Minus.toFixed(1)}/40).
                        </Text>
                    </View>
                )}
            </Card>

            {/* Grade B */}
            <Card>
                <Text style={styles.gradeTitle}>Grade B</Text>
                <Text style={styles.gradeRequired}>Requires: 78 Absolute</Text>

                {achievable_B === 'achieved' ? (
                    <View style={styles.achievedBox}>
                        <Text style={styles.achievedText}>✓ B Grade Already Achieved</Text>
                    </View>
                ) : achievable_B === 'achievable' ? (
                    <View style={styles.achievableBox}>
                        <Text style={styles.achievableText}>
                            You need <Text style={styles.achievableBold}>{needed_B.toFixed(1)}/40</Text> in the final exam.
                        </Text>
                    </View>
                ) : (
                    <View style={styles.notAchievableBox}>
                        <Text style={styles.notAchievableText}>
                            B is no longer achievable (would need {needed_B.toFixed(1)}/40).
                        </Text>
                    </View>
                )}
            </Card>

            {/* Grade B+ */}
            <Card>
                <Text style={styles.gradeTitle}>Grade B+</Text>
                <Text style={styles.gradeRequired}>Requires: 82 Absolute</Text>

                {achievable_B_Plus === 'achieved' ? (
                    <View style={styles.achievedBox}>
                        <Text style={styles.achievedText}>✓ B+ Grade Already Achieved</Text>
                    </View>
                ) : achievable_B_Plus === 'achievable' ? (
                    <View style={styles.achievableBox}>
                        <Text style={styles.achievableText}>
                            You need <Text style={styles.achievableBold}>{needed_B_Plus.toFixed(1)}/40</Text> in the final exam.
                        </Text>
                    </View>
                ) : (
                    <View style={styles.notAchievableBox}>
                        <Text style={styles.notAchievableText}>
                            B+ is no longer achievable (would need {needed_B_Plus.toFixed(1)}/40).
                        </Text>
                    </View>
                )}
            </Card>

            {/* Grade A */}
            <Card>
                <Text style={styles.gradeTitle}>Grade A</Text>
                <Text style={styles.gradeRequired}>Requires: 86 Absolute</Text>

                {achievable_A === 'achieved' ? (
                    <View style={styles.achievedBox}>
                        <Text style={styles.achievedText}>✓ A Grade Already Achieved</Text>
                    </View>
                ) : achievable_A === 'achievable' ? (
                    <View style={styles.achievableBox}>
                        <Text style={styles.achievableText}>
                            You need <Text style={styles.achievableBold}>{needed_A.toFixed(1)}/40</Text> in the final exam.
                        </Text>
                    </View>
                ) : (
                    <View style={styles.notAchievableBox}>
                        <Text style={styles.notAchievableText}>
                            A is no longer achievable (would need {needed_A.toFixed(1)}/40).
                        </Text>
                    </View>
                )}
            </Card>

            {/* Grade A+ */}
            <Card>
                <Text style={styles.gradeTitle}>Grade A+</Text>
                <Text style={styles.gradeRequired}>Requires: 90 Absolute</Text>

                {achievable_A_Plus === 'achieved' ? (
                    <View style={styles.achievedBox}>
                        <Text style={styles.achievedText}>✓ A+ Grade Already Achieved</Text>
                    </View>
                ) : achievable_A_Plus === 'achievable' ? (
                    <View style={styles.achievableBox}>
                        <Text style={styles.achievableText}>
                            You need <Text style={styles.achievableBold}>{needed_A_Plus.toFixed(1)}/40</Text> in the final exam.
                        </Text>
                    </View>
                ) : (
                    <View style={styles.notAchievableBox}>
                        <Text style={styles.notAchievableText}>
                            A+ is no longer achievable (would need {needed_A_Plus.toFixed(1)}/40).
                        </Text>
                    </View>
                )}
            </Card>
            <View style={{ height: 80 }} />
        </ScrollView>
    );
};

// COURSE FEEDBACK SCREEN
const FeedbackScreen = () => {
    const [expandedCourse, setExpandedCourse] = useState(null);
    const [formState, setFormState] = useState({});
    const [submittedCourses, setSubmittedCourses] = useState(
        coursesData.filter(c => c.feedback.submitted).map(c => c.id)
    );
    const [successMessage, setSuccessMessage] = useState({});

    const handleFormChange = (courseId, field, value) => {
        setFormState(prev => ({
            ...prev,
            [courseId]: {
                ...prev[courseId],
                [field]: value
            }
        }));
    };

    const validateForm = (courseId) => {
        const form = formState[courseId];
        if (!form || !form.feedbackText || form.feedbackText.trim() === '') {
            Alert.alert('Validation Error', 'Please enter your feedback');
            return false;
        }
        if (!form.rating) {
            Alert.alert('Validation Error', 'Please select a rating');
            return false;
        }
        return true;
    };

    const handleSubmitFeedback = (courseId) => {
        if (!validateForm(courseId)) return;

        const form = formState[courseId];

        setSubmittedCourses(prev => [...prev, courseId]);
        setSuccessMessage(prev => ({
            ...prev,
            [courseId]: true
        }));

        setTimeout(() => {
            setSuccessMessage(prev => ({
                ...prev,
                [courseId]: false
            }));
        }, 2000);
    };

    return (
        <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
            <Header title="Course Feedback" subtitle="Track your feedback and instructor responses" />

            {coursesData.map((course) => {
                const feedback = course.feedback;
                const isExpanded = expandedCourse === course.id;
                const isSubmitted = submittedCourses.includes(course.id);
                const showSuccess = successMessage[course.id];
                const form = formState[course.id] || { feedbackText: '', rating: 0 };

                return (
                    <Card key={course.id}>
                        <TouchableOpacity
                            onPress={() => {
                                setExpandedCourse(isExpanded ? null : course.id);
                                setSuccessMessage(prev => ({
                                    ...prev,
                                    [course.id]: false
                                }));
                            }}
                            activeOpacity={0.7}
                        >
                            <View style={styles.feedbackHeader}>
                                <Text style={styles.courseName}>{course.name}</Text>
                                <View style={styles.courseStatus}>
                                    {isSubmitted ? (
                                        <Text style={styles.statusBadgeSubmitted}>✓ Submitted</Text>
                                    ) : (
                                        <Text style={styles.statusBadgePending}>Pending</Text>
                                    )}
                                </View>
                            </View>
                        </TouchableOpacity>

                        {isExpanded && (
                            <View style={styles.feedbackContent}>
                                {/* Submitted Feedback - Show Timeline */}
                                {isSubmitted && (
                                    <>
                                        {showSuccess && (
                                            <View style={styles.successBox}>
                                                <Text style={styles.successText}>
                                                    ✓ Feedback submitted successfully
                                                </Text>
                                                <Text style={styles.successSubtext}>
                                                    Status: Awaiting instructor review
                                                </Text>
                                            </View>
                                        )}

                                        {/* Feedback Status Timeline */}
                                        <View style={styles.statusTimeline}>
                                            <View
                                                style={[
                                                    styles.timelineItem,
                                                    styles.timelineItemActive,
                                                ]}
                                            >
                                                <Text style={styles.timelineCheckmark}>✓</Text>
                                                <Text style={styles.timelineLabel}>Submitted</Text>
                                            </View>

                                            <View
                                                style={[
                                                    styles.timelineItem,
                                                    feedback.read && styles.timelineItemActive,
                                                ]}
                                            >
                                                <Text style={styles.timelineCheckmark}>
                                                    {feedback.read ? '✓' : '○'}
                                                </Text>
                                                <Text style={styles.timelineLabel}>Read</Text>
                                            </View>

                                            <View
                                                style={[
                                                    styles.timelineItem,
                                                    feedback.responded && styles.timelineItemActive,
                                                ]}
                                            >
                                                <Text style={styles.timelineCheckmark}>
                                                    {feedback.responded ? '✓' : '○'}
                                                </Text>
                                                <Text style={styles.timelineLabel}>Responded</Text>
                                            </View>

                                            <View
                                                style={[
                                                    styles.timelineItem,
                                                    feedback.actionConfirmed && styles.timelineItemActive,
                                                ]}
                                            >
                                                <Text style={styles.timelineCheckmark}>
                                                    {feedback.actionConfirmed ? '✓' : '○'}
                                                </Text>
                                                <Text style={styles.timelineLabel}>Action Confirmed</Text>
                                            </View>
                                        </View>

                                        {/* Student Message */}
                                        <View style={styles.messageBox}>
                                            <Text style={styles.messageLabel}>Your Feedback</Text>
                                            <Text style={styles.messageText}>
                                                "{form.feedbackText || feedback.studentMessage}"
                                            </Text>
                                        </View>

                                        {/* Rating */}
                                        <View style={styles.messageBox}>
                                            <Text style={styles.messageLabel}>Your Rating</Text>
                                            <Text style={styles.ratingText}>
                                                {'⭐'.repeat(form.rating || feedback.rating || 0)}
                                            </Text>
                                        </View>

                                        {/* Instructor Response */}
                                        {feedback.responded && feedback.instructorResponse && (
                                            <View style={styles.messageBox}>
                                                <Text style={styles.messageLabel}>Instructor Response</Text>
                                                <Text style={styles.messageText}>
                                                    "{feedback.instructorResponse}"
                                                </Text>
                                            </View>
                                        )}

                                        {!feedback.responded && (
                                            <View style={styles.waitingBox}>
                                                <Text style={styles.waitingText}>
                                                    Waiting for instructor response...
                                                </Text>
                                            </View>
                                        )}
                                    </>
                                )}

                                {/* Feedback Form - For Not Yet Submitted */}
                                {!isSubmitted && (
                                    <>
                                        {/* Course Selector */}
                                        <Text style={styles.formLabel}>Select Course</Text>
                                        <View style={styles.dropdownContainer}>
                                            <Text style={styles.dropdownText}>{course.name}</Text>
                                        </View>

                                        {/* Feedback Text Input */}
                                        <Text style={[styles.formLabel, { marginTop: 12 }]}>Your Feedback</Text>
                                        <TextInput
                                            style={styles.feedbackInput}
                                            placeholder="Share your feedback here..."
                                            placeholderTextColor="#9CA3AF"
                                            multiline
                                            numberOfLines={4}
                                            value={form.feedbackText || ''}
                                            onChangeText={(text) => handleFormChange(course.id, 'feedbackText', text)}
                                        />

                                        {/* Rating */}
                                        <Text style={[styles.formLabel, { marginTop: 12 }]}>Rating</Text>
                                        <View style={styles.ratingContainer}>
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <TouchableOpacity
                                                    key={star}
                                                    onPress={() => handleFormChange(course.id, 'rating', star)}
                                                >
                                                    <Text style={[
                                                        styles.ratingButton,
                                                        (form.rating || 0) >= star && styles.ratingButtonActive
                                                    ]}>
                                                        ○
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                        <View style={styles.ratingLabels}>
                                            {[1, 2, 3, 4, 5].map((num) => (
                                                <Text key={num} style={styles.ratingLabel}>{num}</Text>
                                            ))}
                                        </View>

                                        {/* Submit Button */}
                                        <Button
                                            title="Submit Feedback"
                                            onPress={() => handleSubmitFeedback(course.id)}
                                            style={{ marginTop: 16 }}
                                        />
                                    </>
                                )}
                            </View>
                        )}
                    </Card>
                );
            })}
            <View style={{ height: 80 }} />
        </ScrollView>
    );
};

// ACADEMIC DASHBOARD SCREEN
const DashboardScreen = () => {
    const chartWidth = 350;

    // Data for Bar Chart - Marks by Course
    const marksChartData = {
        labels: coursesData.map((c) => c.name.substring(0, 10)),
        datasets: [
            {
                data: coursesData.map((c) => calculateCurrentAbsolute(c)),
            },
        ],
    };

    // Data for Line Chart - CGPA Progression
    const cgpaChartData = {
        labels: ['S1', 'S2', 'S3', 'S4', 'S5'],
        datasets: [
            {
                data: [2.8, 3.0, 3.15, 3.3, 3.42],
            },
        ],
    };

    // PLO Data
    const ploData = [
        { name: 'PLO 1 - Design', score: 90 },
        { name: 'PLO 2 - Analysis', score: 72 },
        { name: 'PLO 3 - Implementation', score: 88 },
        { name: 'PLO 4 - Communication', score: 61 },
    ];

    const worstPLO = ploData.reduce((worst, plo) =>
        plo.score < worst.score ? plo : worst
    );

    return (
        <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
            <Header title="Academic Dashboard" subtitle="Your academic performance at a glance" />

            {/* Marks by Course */}
            <Text style={styles.sectionLabel}>Absolute Marks by Course</Text>
            <Card style={styles.chartCard}>
                <BarChart
                    data={marksChartData}
                    width={chartWidth}
                    height={250}
                    yAxisLabel=""
                    yAxisSuffix=""
                    chartConfig={{
                        backgroundColor: '#FFFFFF',
                        backgroundGradientFrom: '#FFFFFF',
                        backgroundGradientTo: '#FFFFFF',
                        decimalPlaces: 0,
                        color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
                        labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
                        style: { borderRadius: 16 },
                    }}
                    style={styles.chart}
                />
            </Card>

            {/* CGPA Progression */}
            <Text style={styles.sectionLabel}>CGPA Progression</Text>
            <Card style={styles.chartCard}>
                <LineChart
                    data={cgpaChartData}
                    width={chartWidth}
                    height={250}
                    yAxisLabel=""
                    yAxisSuffix=""
                    chartConfig={{
                        backgroundColor: '#FFFFFF',
                        backgroundGradientFrom: '#FFFFFF',
                        backgroundGradientTo: '#FFFFFF',
                        decimalPlaces: 2,
                        color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
                        labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
                        style: { borderRadius: 16 },
                    }}
                    style={styles.chart}
                />
            </Card>

            {/* PLO Performance */}
            <Text style={styles.sectionLabel}>PLO Performance</Text>
            <Card>
                {ploData.map((plo) => (
                    <View key={plo.name} style={styles.ploItem}>
                        <Text style={styles.ploName}>{plo.name}</Text>
                        <View style={styles.ploBarContainer}>
                            <View style={[styles.ploBar, { width: `${plo.score}%` }]} />
                        </View>
                        <Text style={styles.ploScore}>{plo.score}%</Text>
                    </View>
                ))}
            </Card>

            {/* PLO Alert */}
            <Card style={styles.ploAlertCard}>
                <Text style={styles.ploAlertText}>
                    {worstPLO.name} needs improvement
                </Text>
            </Card>
            <View style={{ height: 80 }} />
        </ScrollView>
    );
};

// ============================================================================
// MAIN APP
// ============================================================================

export default function App() {
    const [currentScreen, setCurrentScreen] = useState('home');

    const renderScreen = () => {
        switch (currentScreen) {
            case 'home':
                return <HomeScreen />;
            case 'attendance':
                return <AttendanceScreen />;
            case 'marks':
                return <MarksScreen />;
            case 'feedback':
                return <FeedbackScreen />;
            case 'dashboard':
                return <DashboardScreen />;
            default:
                return <HomeScreen />;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {renderScreen()}

            {/* Bottom Navigation */}
            <View style={styles.bottomNav}>
                <NavButton
                    label="Home"
                    onPress={() => setCurrentScreen('home')}
                    active={currentScreen === 'home'}
                />
                <NavButton
                    label="Attendance"
                    onPress={() => setCurrentScreen('attendance')}
                    active={currentScreen === 'attendance'}
                />
                <NavButton
                    label="Marks"
                    onPress={() => setCurrentScreen('marks')}
                    active={currentScreen === 'marks'}
                />
                <NavButton
                    label="Feedback"
                    onPress={() => setCurrentScreen('feedback')}
                    active={currentScreen === 'feedback'}
                />
                <NavButton
                    label="Dashboard"
                    onPress={() => setCurrentScreen('dashboard')}
                    active={currentScreen === 'dashboard'}
                />
            </View>
        </SafeAreaView>
    );
}

const NavButton = ({ label, onPress, active }) => (
    <TouchableOpacity
        style={[styles.navButton, active && styles.navButtonActive]}
        onPress={onPress}
    >
        <Text
            style={[styles.navButtonText, active && styles.navButtonTextActive]}
        >
            {label}
        </Text>
    </TouchableOpacity>
);

// STYLES

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    screen: {
        flex: 1,
        padding: 16,
        paddingBottom: 120,
        marginTop:40,
    },

    // Header
    headerContainer: {
        marginVertical: 16,
        marginBottom: 12,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#111827',
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 4,
    },

    // Cards
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
    },
    alertCard: {
        borderLeftWidth: 4,
        marginBottom: 10,
    },
    alertCourse: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
    },
    alertMessage: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 4,
    },
    alertDetail: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 4,
        fontStyle: 'italic',
    },

    // Student Info
    studentName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
    },
    studentId: {
        fontSize: 13,
        color: '#9CA3AF',
        marginTop: 4,
    },
    studentDetails: {
        marginTop: 12,
        gap: 16,
    },
    detailLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        fontWeight: '500',
    },
    detailValue: {
        fontSize: 14,
        color: '#111827',
        marginTop: 2,
    },

    // Summary
    summaryRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 12,
    },
    summaryCard: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 20,
    },
    summaryLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        marginBottom: 6,
    },
    summaryValue: {
        fontSize: 24,
        fontWeight: '700',
        color: '#3B82F6',
    },

    // Sections
    sectionLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
        marginTop: 16,
        marginBottom: 8,
        textTransform: 'uppercase',
    },
    emptyMessage: {
        fontSize: 15,
        color: '#10B981',
        textAlign: 'center',
        padding: 16,
    },

    // Urgent Card
    urgentCard: {
        backgroundColor: '#FEF3C7',
    },
    urgentCourse: {
        fontSize: 18,
        fontWeight: '700',
        color: '#92400E',
    },
    urgentReason: {
        fontSize: 13,
        color: '#B45309',
        marginTop: 6,
    },

    // Course Card
    courseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    courseName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
    },
    courseStatus: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    courseStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 12,
    },
    statItem: {
        flex: 1,
    },
    statLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 16,
        fontWeight: '700',
        color: '#3B82F6',
    },

    // Progress Bar
    progressContainer: {
        marginVertical: 10,
    },
    progressLabel: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    progressLabelText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#4B5563',
    },
    progressValue: {
        fontSize: 13,
        fontWeight: '600',
        color: '#3B82F6',
    },
    progressBarBg: {
        height: 8,
        backgroundColor: '#E5E7EB',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#3B82F6',
    },

    // Attendance Screen
    courseSelector: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 12,
    },
    courseSelectorButton: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: '#E5E7EB',
        borderRadius: 8,
    },
    courseSelectorButtonActive: {
        backgroundColor: '#3B82F6',
    },
    courseSelectorText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#6B7280',
    },
    courseSelectorTextActive: {
        color: '#FFFFFF',
    },

    attendanceStats: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginVertical: 12,
        gap: 8,
    },
    statBox: {
        flex: 1,
        backgroundColor: '#F3F4F6',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    largePercentage: {
        fontSize: 40,
        fontWeight: '700',
        color: '#3B82F6',
        textAlign: 'center',
        marginVertical: 12,
    },
    requiredLabel: {
        fontSize: 13,
        color: '#9CA3AF',
        textAlign: 'center',
    },
    statusBox: {
        backgroundColor: '#F3F4F6',
        padding: 12,
        borderRadius: 8,
        marginTop: 12,
        alignItems: 'center',
    },
    statusText: {
        fontSize: 16,
        fontWeight: '700',
    },

    recoveryText: {
        fontSize: 14,
        color: '#111827',
        lineHeight: 20,
    },
    recoveryBold: {
        fontWeight: '700',
    },
    recoverySmall: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 8,
    },

    impossibleCard: {
        backgroundColor: '#FEE2E2',
    },
    impossibleText: {
        fontSize: 14,
        color: '#7F1D1D',
        fontWeight: '500',
    },

    nextClassAnalysis: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    nextClassRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },
    nextClassLabel: {
        fontSize: 13,
        color: '#6B7280',
    },
    nextClassValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#3B82F6',
    },
    nextClassRecommendation: {
        marginTop: 12,
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: '#F3F4F6',
    },
    recGreen: {
        fontSize: 13,
        color: '#10B981',
        fontWeight: '500',
    },
    recRed: {
        fontSize: 13,
        color: '#DC2626',
        fontWeight: '500',
    },

    // Marks Screen
    totalCard: {
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#BFDBFE',
    },
    totalLabel: {
        fontSize: 13,
        color: '#1E40AF',
    },
    totalValue: {
        fontSize: 32,
        fontWeight: '700',
        color: '#3B82F6',
        marginTop: 8,
    },
    finalExamBox: {
        marginVertical: 10,
        paddingVertical: 8,
    },

    gradeTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 4,
    },
    gradeRequired: {
        fontSize: 12,
        color: '#9CA3AF',
        marginBottom: 8,
    },
    achievedBox: {
        backgroundColor: '#D1FAE5',
        padding: 10,
        borderRadius: 6,
    },
    achievedText: {
        color: '#065F46',
        fontSize: 13,
        fontWeight: '500',
    },
    achievableBox: {
        backgroundColor: '#FEF3C7',
        padding: 10,
        borderRadius: 6,
    },
    achievableText: {
        color: '#92400E',
        fontSize: 13,
        lineHeight: 18,
    },
    achievableBold: {
        fontWeight: '700',
    },
    notAchievableBox: {
        backgroundColor: '#FEE2E2',
        padding: 10,
        borderRadius: 6,
    },
    notAchievableText: {
        color: '#7F1D1D',
        fontSize: 13,
    },

    // Feedback Screen
    feedbackHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    expandIcon: {
        fontSize: 20,
        color: '#3B82F6',
        fontWeight: '700',
    },
    statusBadgeSubmitted: {
        fontSize: 12,
        fontWeight: '600',
        color: '#10B981',
        backgroundColor: '#D1FAE5',
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 4,
    },
    statusBadgePending: {
        fontSize: 12,
        fontWeight: '600',
        color: '#F59E0B',
        backgroundColor: '#FEF3C7',
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 4,
    },
    feedbackContent: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    successBox: {
        backgroundColor: '#D1FAE5',
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,
    },
    successText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#065F46',
    },
    successSubtext: {
        fontSize: 12,
        color: '#0D9488',
        marginTop: 4,
    },
    noFeedback: {
        fontSize: 13,
        color: '#9CA3AF',
        fontStyle: 'italic',
    },
    statusTimeline: {
        marginVertical: 12,
    },
    timelineItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 6,
    },
    timelineCheckmark: {
        fontSize: 14,
        fontWeight: '700',
        color: '#9CA3AF',
        marginRight: 8,
        width: 20,
    },
    timelineItemActive: {},
    timelineLabel: {
        fontSize: 12,
        color: '#6B7280',
    },
    messageBox: {
        backgroundColor: '#F9FAFB',
        padding: 10,
        borderRadius: 6,
        marginVertical: 8,
    },
    messageLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#6B7280',
        marginBottom: 4,
    },
    messageText: {
        fontSize: 13,
        color: '#111827',
        lineHeight: 18,
    },
    ratingText: {
        fontSize: 18,
        letterSpacing: 4,
    },
    waitingBox: {
        backgroundColor: '#F3F4F6',
        padding: 10,
        borderRadius: 6,
        marginTop: 8,
        alignItems: 'center',
    },
    waitingText: {
        fontSize: 12,
        color: '#9CA3AF',
    },

    // Feedback Form
    formLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#6B7280',
        marginBottom: 8,
    },
    dropdownContainer: {
        backgroundColor: '#F3F4F6',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    dropdownText: {
        fontSize: 13,
        color: '#111827',
        fontWeight: '500',
    },
    feedbackInput: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        padding: 12,
        fontSize: 13,
        color: '#111827',
        textAlignVertical: 'top',
        backgroundColor: '#FFFFFF',
        minHeight: 100,
    },
    ratingContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
        marginVertical: 8,
    },
    ratingButton: {
        fontSize: 24,
        color: '#E5E7EB',
    },
    ratingButtonActive: {
        color: '#F59E0B',
    },
    ratingLabels: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 12,
    },
    ratingLabel: {
        fontSize: 11,
        color: '#9CA3AF',
        fontWeight: '500',
    },

    // Dashboard
    chartCard: {
        alignItems: 'center',
    },
    chart: {
        borderRadius: 16,
    },
    ploItem: {
        marginVertical: 8,
    },
    ploName: {
        fontSize: 13,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 6,
    },
    ploBarContainer: {
        height: 12,
        backgroundColor: '#E5E7EB',
        borderRadius: 6,
        overflow: 'hidden',
        marginBottom: 4,
    },
    ploBar: {
        height: '100%',
        backgroundColor: '#10B981',
    },
    ploScore: {
        fontSize: 12,
        color: '#9CA3AF',
    },
    ploAlertCard: {
        backgroundColor: '#F3F4F6',
    },
    ploAlertText: {
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },

    // Buttons
    button: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginVertical: 8,
    },
    buttonPrimary: {
        backgroundColor: '#3B82F6',
    },
    buttonSecondary: {
        backgroundColor: '#E5E7EB',
    },
    buttonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    buttonTextPrimary: {
        color: '#FFFFFF',
    },
    buttonTextSecondary: {
        color: '#111827',
    },

    // Bottom Navigation
    bottomNav: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        height: 60,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: -2 },
        elevation: 5,
    },
    navButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    navButtonActive: {
        borderBottomWidth: 3,
        borderBottomColor: '#3B82F6',
    },
    navButtonText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#9CA3AF',
    },
    navButtonTextActive: {
        color: '#3B82F6',
    },
    warningCard: {
        backgroundColor: '#FEF3C7',
        borderLeftWidth: 4,
        borderLeftColor: '#F59E0B',
    },
    warningText: {
        fontSize: 13,
        color: '#92400E',
        lineHeight: 18,
    },
    incompleteText: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        fontStyle: 'italic',
    },
});