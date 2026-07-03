import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Platform,
  Alert,
  KeyboardAvoidingView,
  Share,
  Clipboard,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  summary: string;
  experience: Array<{
    company: string;
    position: string;
    duration: string;
    description: string;
  }>;
  education: Array<{
    institution: string;
    degree: string;
    year: string;
  }>;
  skills: string;
  projects: Array<{
    name: string;
    description: string;
    technologies: string;
  }>;
}

export default function ResumeBuilder({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(1);
  const [showPreview, setShowPreview] = useState(false);
  const [resumeData, setResumeData] = useState<ResumeData>({
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    summary: '',
    experience: [{ company: '', position: '', duration: '', description: '' }],
    education: [{ institution: '', degree: '', year: '' }],
    skills: '',
    projects: [{ name: '', description: '', technologies: '' }],
  });

  const addExperience = () => {
    setResumeData({
      ...resumeData,
      experience: [...resumeData.experience, { company: '', position: '', duration: '', description: '' }],
    });
  };

  const addEducation = () => {
    setResumeData({
      ...resumeData,
      education: [...resumeData.education, { institution: '', degree: '', year: '' }],
    });
  };

  const addProject = () => {
    setResumeData({
      ...resumeData,
      projects: [...resumeData.projects, { name: '', description: '', technologies: '' }],
    });
  };

  const updateExperience = (index: number, field: string, value: string) => {
    const newExperience = [...resumeData.experience];
    newExperience[index] = { ...newExperience[index], [field]: value };
    setResumeData({ ...resumeData, experience: newExperience });
  };

  const updateEducation = (index: number, field: string, value: string) => {
    const newEducation = [...resumeData.education];
    newEducation[index] = { ...newEducation[index], [field]: value };
    setResumeData({ ...resumeData, education: newEducation });
  };

  const updateProject = (index: number, field: string, value: string) => {
    const newProjects = [...resumeData.projects];
    newProjects[index] = { ...newProjects[index], [field]: value };
    setResumeData({ ...resumeData, projects: newProjects });
  };

  const generateResumeText = (): string => {
    let resume = '';

    // Header Section
    resume += `${resumeData.fullName.toUpperCase()}\n`;
    resume += `${resumeData.email} | ${resumeData.phone}${resumeData.location ? ` | ${resumeData.location}` : ''}\n`;
    if (resumeData.linkedin) resume += `LinkedIn: ${resumeData.linkedin}\n`;
    if (resumeData.github) resume += `GitHub: ${resumeData.github}\n`;
    resume += '\n';

    // Professional Summary
    if (resumeData.summary) {
      resume += 'PROFESSIONAL SUMMARY\n';
      resume += '―――――――――――――――――――――――――――――――――――――――――――――――――――――――――\n';
      resume += `${resumeData.summary}\n\n`;
    }

    // Skills Section
    if (resumeData.skills) {
      resume += 'TECHNICAL SKILLS\n';
      resume += '―――――――――――――――――――――――――――――――――――――――――――――――――――――――――\n';
      resume += `${resumeData.skills}\n\n`;
    }

    // Experience Section
    const validExperience = resumeData.experience.filter(
      exp => exp.company || exp.position || exp.duration || exp.description
    );
    if (validExperience.length > 0) {
      resume += 'PROFESSIONAL EXPERIENCE\n';
      resume += '―――――――――――――――――――――――――――――――――――――――――――――――――――――――――\n';
      validExperience.forEach(exp => {
        if (exp.position) resume += `${exp.position}`;
        if (exp.company) resume += ` | ${exp.company}`;
        resume += '\n';
        if (exp.duration) resume += `${exp.duration}\n`;
        if (exp.description) {
          const descriptions = exp.description.split('\n').filter(d => d.trim());
          descriptions.forEach(desc => {
            resume += `• ${desc.trim()}\n`;
          });
        }
        resume += '\n';
      });
    }

    // Projects Section
    const validProjects = resumeData.projects.filter(
      proj => proj.name || proj.description || proj.technologies
    );
    if (validProjects.length > 0) {
      resume += 'PROJECTS\n';
      resume += '―――――――――――――――――――――――――――――――――――――――――――――――――――――――――\n';
      validProjects.forEach(proj => {
        if (proj.name) resume += `${proj.name}`;
        if (proj.technologies) resume += ` | Technologies: ${proj.technologies}`;
        resume += '\n';
        if (proj.description) resume += `${proj.description}\n`;
        resume += '\n';
      });
    }

    // Education Section
    const validEducation = resumeData.education.filter(
      edu => edu.institution || edu.degree || edu.year
    );
    if (validEducation.length > 0) {
      resume += 'EDUCATION\n';
      resume += '―――――――――――――――――――――――――――――――――――――――――――――――――――――――――\n';
      validEducation.forEach(edu => {
        if (edu.degree) resume += `${edu.degree}`;
        if (edu.institution) resume += ` | ${edu.institution}`;
        resume += '\n';
        if (edu.year) resume += `${edu.year}\n`;
        resume += '\n';
      });
    }

    return resume;
  };

  const generateResumeHTML = (): string => {
    const validExperience = resumeData.experience.filter(
      exp => exp.company || exp.position || exp.duration || exp.description
    );
    const validProjects = resumeData.projects.filter(
      proj => proj.name || proj.description || proj.technologies
    );
    const validEducation = resumeData.education.filter(
      edu => edu.institution || edu.degree || edu.year
    );

    return `
    <!DOCTYPE html>
    <html>
    <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: 'Helvetica', 'Arial', sans-serif;
      font-size: 11pt;
      line-height: 1.4;
      color: #000000;
      padding: 0.75in;
      max-width: 8.5in;
      margin: 0 auto;
    }

    .header {
      text-align: center;
      border-bottom: 2px solid #000000;
      padding-bottom: 12pt;
      margin-bottom: 18pt;
    }

    .name {
      font-size: 24pt;
      font-weight: bold;
      margin-bottom: 8pt;
      letter-spacing: 0.5pt;
    }

    .contact-info {
      font-size: 10pt;
      margin-bottom: 4pt;
    }

    .section {
      margin-bottom: 16pt;
    }

    .section-title {
      font-size: 12pt;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1pt;
      border-bottom: 1px solid #000000;
      padding-bottom: 3pt;
      margin-bottom: 10pt;
    }

    .section-text {
      text-align: justify;
      margin-bottom: 8pt;
    }

    .experience-item, .project-item, .education-item {
      margin-bottom: 12pt;
    }

    .job-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 4pt;
    }

    .job-title {
      font-weight: bold;
      font-size: 11pt;
    }

    .company {
      font-weight: 600;
      font-style: italic;
      font-size: 10.5pt;
      margin-top: 2pt;
    }

    .duration {
      font-size: 10pt;
      color: #333333;
      font-weight: 500;
    }

    .bullet-list {
      margin-left: 20pt;
      margin-top: 4pt;
    }

    .bullet-item {
      margin-bottom: 3pt;
      text-align: justify;
    }

    .project-title {
      font-weight: bold;
      font-size: 11pt;
      margin-bottom: 2pt;
    }

    .technologies {
      font-size: 10pt;
      font-style: italic;
      color: #333333;
      margin-bottom: 4pt;
    }

    .project-description {
      margin-top: 3pt;
    }

    .degree {
      font-weight: bold;
      font-size: 11pt;
    }

    .institution {
      font-size: 10.5pt;
      margin-top: 2pt;
    }

    .edu-year {
      font-size: 10pt;
      color: #333333;
    }

    @media print {
      body {
        padding: 0.5in;
      }
    }
    </style>
    </head>
    <body>
    <!-- Header -->
    <div class="header">
    <div class="name">${resumeData.fullName}</div>
    <div class="contact-info">
    ${resumeData.phone}${resumeData.email ? ' • ' + resumeData.email : ''}${resumeData.location ? ' • ' + resumeData.location : ''}
    </div>
    ${resumeData.linkedin || resumeData.github ? `
      <div class="contact-info">
      ${resumeData.linkedin ? resumeData.linkedin : ''}${resumeData.linkedin && resumeData.github ? ' • ' : ''}${resumeData.github ? resumeData.github : ''}
      </div>
      ` : ''}
      </div>

      ${resumeData.summary ? `
        <!-- Professional Summary -->
        <div class="section">
        <div class="section-title">Professional Summary</div>
        <div class="section-text">${resumeData.summary}</div>
        </div>
        ` : ''}

        ${resumeData.skills ? `
          <!-- Technical Skills -->
          <div class="section">
          <div class="section-title">Technical Skills</div>
          <div class="section-text">${resumeData.skills}</div>
          </div>
          ` : ''}

          ${validExperience.length > 0 ? `
            <!-- Professional Experience -->
            <div class="section">
            <div class="section-title">Professional Experience</div>
            ${validExperience.map(exp => `
              <div class="experience-item">
              <div class="job-header">
              <div>
              ${exp.position ? `<div class="job-title">${exp.position}</div>` : ''}
              ${exp.company ? `<div class="company">${exp.company}</div>` : ''}
              </div>
              ${exp.duration ? `<div class="duration">${exp.duration}</div>` : ''}
              </div>
              ${exp.description ? `
                <ul class="bullet-list">
                ${exp.description.split('\n').filter(d => d.trim()).map(desc =>
                  `<li class="bullet-item">${desc.trim()}</li>`
                ).join('')}
                </ul>
                ` : ''}
                </div>
                `).join('')}
                </div>
                ` : ''}

                ${validProjects.length > 0 ? `
                  <!-- Projects -->
                  <div class="section">
                  <div class="section-title">Projects</div>
                  ${validProjects.map(proj => `
                    <div class="project-item">
                    ${proj.name ? `<div class="project-title">${proj.name}</div>` : ''}
                    ${proj.technologies ? `<div class="technologies">${proj.technologies}</div>` : ''}
                    ${proj.description ? `<div class="project-description">${proj.description}</div>` : ''}
                    </div>
                    `).join('')}
                    </div>
                    ` : ''}

                    ${validEducation.length > 0 ? `
                      <!-- Education -->
                      <div class="section">
                      <div class="section-title">Education</div>
                      ${validEducation.map(edu => `
                        <div class="education-item">
                        <div class="job-header">
                        <div>
                        ${edu.degree ? `<div class="degree">${edu.degree}</div>` : ''}
                        ${edu.institution ? `<div class="institution">${edu.institution}</div>` : ''}
                        </div>
                        ${edu.year ? `<div class="edu-year">${edu.year}</div>` : ''}
                        </div>
                        </div>
                        `).join('')}
                        </div>
                        ` : ''}
                        </body>
                        </html>
                        `;
  };

  const handleDownloadPDF = async () => {
    try {
      Alert.alert('Generating PDF', 'Please wait...');

      const html = generateResumeHTML();
      const { uri } = await Print.printToFileAsync({
        html,
        base64: false
      });

      // For Android, save to Downloads folder
      if (Platform.OS === 'android') {
        const fileName = `${resumeData.fullName.replace(/\s+/g, '_')}_Resume.pdf`;
        const downloadPath = `${FileSystem.documentDirectory}${fileName}`;

        await FileSystem.moveAsync({
          from: uri,
          to: downloadPath
        });

        // Share the PDF
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(downloadPath, {
            mimeType: 'application/pdf',
            dialogTitle: 'Save Resume PDF',
            UTI: 'com.adobe.pdf'
          });
        } else {
          Alert.alert('Success', `PDF saved to: ${downloadPath}`);
        }
      } else {
        // For iOS
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Save Resume PDF'
          });
        }
      }

    } catch (error) {
      console.error('Error generating PDF:', error);
      Alert.alert('Error', 'Failed to generate PDF. Please try copying the text instead.');
    }
  };

  const generateResume = () => {
    // Validate that at least some basic information is filled
    if (!resumeData.fullName.trim()) {
      Alert.alert('Missing Information', 'Please enter your full name before generating the resume.');
      return;
    }
    if (!resumeData.email.trim()) {
      Alert.alert('Missing Information', 'Please enter your email before generating the resume.');
      return;
    }

    setShowPreview(true);
  };

  const handleCopyResume = async () => {
    const resumeText = generateResumeText();
    Clipboard.setString(resumeText);
    Alert.alert('Copied!', 'Resume has been copied to clipboard. You can paste it into a document editor.');
  };

  const handleShareResume = async () => {
    const resumeText = generateResumeText();
    try {
      await Share.share({
        message: resumeText,
        title: `${resumeData.fullName} - Resume`,
      });
    } catch (error) {
      Alert.alert('Error', 'Unable to share resume. Please try copying instead.');
    }
  };

  if (showPreview) {
    return (
      <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
      <LinearGradient colors={['#0F172A', '#1E293B']} style={styles.gradient}>
      {/* Header */}
      <View style={styles.header}>
      <TouchableOpacity onPress={() => setShowPreview(false)} style={styles.backButton}>
      <Text style={styles.backButtonText}>← Edit</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Resume Preview</Text>
      <View style={styles.placeholder} />
      </View>

      {/* Resume Preview */}
      <ScrollView style={styles.previewScrollView} showsVerticalScrollIndicator={false}>
      <View style={styles.resumeContainer}>
      {/* Header Section - Professional Style */}
      <View style={styles.resumeHeader}>
      <Text style={styles.resumeName}>{resumeData.fullName}</Text>
      <View style={styles.contactRow}>
      {resumeData.phone && (
        <>
        <Text style={styles.contactItem}>{resumeData.phone}</Text>
        <Text style={styles.contactDivider}>•</Text>
        </>
      )}
      {resumeData.email && (
        <>
        <Text style={styles.contactItem}>{resumeData.email}</Text>
        {resumeData.location && <Text style={styles.contactDivider}>•</Text>}
        </>
      )}
      {resumeData.location && (
        <Text style={styles.contactItem}>{resumeData.location}</Text>
      )}
      </View>
      {(resumeData.linkedin || resumeData.github) && (
        <View style={styles.contactRow}>
        {resumeData.linkedin && (
          <>
          <Text style={styles.contactItem}>{resumeData.linkedin}</Text>
          {resumeData.github && <Text style={styles.contactDivider}>•</Text>}
          </>
        )}
        {resumeData.github && (
          <Text style={styles.contactItem}>{resumeData.github}</Text>
        )}
        </View>
      )}
      </View>

      {/* Professional Summary */}
      {resumeData.summary && (
        <View style={styles.resumeSection}>
        <Text style={styles.sectionTitle}>PROFESSIONAL SUMMARY</Text>
        <Text style={styles.sectionText}>{resumeData.summary}</Text>
        </View>
      )}

      {/* Skills */}
      {resumeData.skills && (
        <View style={styles.resumeSection}>
        <Text style={styles.sectionTitle}>TECHNICAL SKILLS</Text>
        <Text style={styles.sectionText}>{resumeData.skills}</Text>
        </View>
      )}

      {/* Experience */}
      {resumeData.experience.some(exp => exp.company || exp.position) && (
        <View style={styles.resumeSection}>
        <Text style={styles.sectionTitle}>PROFESSIONAL EXPERIENCE</Text>
        {resumeData.experience
          .filter(exp => exp.company || exp.position || exp.duration || exp.description)
          .map((exp, index) => (
            <View key={index} style={styles.experienceItem}>
            <View style={styles.experienceHeader}>
            <View style={styles.experienceLeft}>
            {exp.position && (
              <Text style={styles.jobTitle}>{exp.position}</Text>
            )}
            {exp.company && (
              <Text style={styles.company}>{exp.company}</Text>
            )}
            </View>
            {exp.duration && (
              <Text style={styles.duration}>{exp.duration}</Text>
            )}
            </View>
            {exp.description && (
              <View style={styles.bulletContainer}>
              {exp.description.split('\n').filter(d => d.trim()).map((desc, i) => (
                <View key={i} style={styles.bulletRow}>
                <Text style={styles.bulletPoint}>•</Text>
                <Text style={styles.bulletText}>{desc.trim()}</Text>
                </View>
              ))}
              </View>
            )}
            </View>
          ))}
          </View>
      )}

      {/* Projects */}
      {resumeData.projects.some(proj => proj.name) && (
        <View style={styles.resumeSection}>
        <Text style={styles.sectionTitle}>PROJECTS</Text>
        {resumeData.projects
          .filter(proj => proj.name || proj.description || proj.technologies)
          .map((proj, index) => (
            <View key={index} style={styles.projectItem}>
            <View style={styles.projectHeader}>
            {proj.name && (
              <Text style={styles.projectTitle}>{proj.name}</Text>
            )}
            {proj.technologies && (
              <Text style={styles.technologies}>{proj.technologies}</Text>
            )}
            </View>
            {proj.description && (
              <Text style={styles.projectDescription}>{proj.description}</Text>
            )}
            </View>
          ))}
          </View>
      )}

      {/* Education */}
      {resumeData.education.some(edu => edu.institution || edu.degree) && (
        <View style={styles.resumeSection}>
        <Text style={styles.sectionTitle}>EDUCATION</Text>
        {resumeData.education
          .filter(edu => edu.institution || edu.degree || edu.year)
          .map((edu, index) => (
            <View key={index} style={styles.educationItem}>
            <View style={styles.educationHeader}>
            <View>
            {edu.degree && (
              <Text style={styles.degree}>{edu.degree}</Text>
            )}
            {edu.institution && (
              <Text style={styles.institution}>{edu.institution}</Text>
            )}
            </View>
            {edu.year && (
              <Text style={styles.eduYear}>{edu.year}</Text>
            )}
            </View>
            </View>
          ))}
          </View>
      )}
      </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.previewButtonContainer}>
      <TouchableOpacity
      style={[styles.previewButton, styles.downloadButton]}
      onPress={handleDownloadPDF}
      >
      <Text style={styles.previewButtonText}>📥 Download PDF</Text>
      </TouchableOpacity>
      <TouchableOpacity
      style={[styles.previewButton, styles.copyButton]}
      onPress={handleCopyResume}
      >
      <Text style={styles.previewButtonText}>📋 Copy</Text>
      </TouchableOpacity>
      <TouchableOpacity
      style={[styles.previewButton, styles.shareButton]}
      onPress={handleShareResume}
      >
      <Text style={styles.previewButtonText}>📤 Share</Text>
      </TouchableOpacity>
      </View>
      </LinearGradient>
      </KeyboardAvoidingView>
    );
  }

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContent}>
          <Text style={styles.stepTitle}>Personal Information</Text>
          <TextInput
          style={styles.input}
          placeholder="Full Name *"
          placeholderTextColor="#64748B"
          value={resumeData.fullName}
          onChangeText={(text) => setResumeData({ ...resumeData, fullName: text })}
          />
          <TextInput
          style={styles.input}
          placeholder="Email *"
          placeholderTextColor="#64748B"
          value={resumeData.email}
          onChangeText={(text) => setResumeData({ ...resumeData, email: text })}
          keyboardType="email-address"
          autoCapitalize="none"
          />
          <TextInput
          style={styles.input}
          placeholder="Phone"
          placeholderTextColor="#64748B"
          value={resumeData.phone}
          onChangeText={(text) => setResumeData({ ...resumeData, phone: text })}
          keyboardType="phone-pad"
          />
          <TextInput
          style={styles.input}
          placeholder="Location (City, State)"
          placeholderTextColor="#64748B"
          value={resumeData.location}
          onChangeText={(text) => setResumeData({ ...resumeData, location: text })}
          />
          <TextInput
          style={styles.input}
          placeholder="LinkedIn URL"
          placeholderTextColor="#64748B"
          value={resumeData.linkedin}
          onChangeText={(text) => setResumeData({ ...resumeData, linkedin: text })}
          autoCapitalize="none"
          />
          <TextInput
          style={styles.input}
          placeholder="GitHub URL"
          placeholderTextColor="#64748B"
          value={resumeData.github}
          onChangeText={(text) => setResumeData({ ...resumeData, github: text })}
          autoCapitalize="none"
          />
          </View>
        );

        case 2:
          return (
            <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Professional Summary</Text>
            <Text style={styles.stepDescription}>
            Write a brief professional summary (2-3 sentences highlighting your expertise and career goals)
            </Text>
            <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="e.g., Results-driven software engineer with 5+ years of experience in full-stack development. Specialized in React, Node.js, and cloud technologies. Passionate about building scalable applications and leading technical teams."
            placeholderTextColor="#64748B"
            value={resumeData.summary}
            onChangeText={(text) => setResumeData({ ...resumeData, summary: text })}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            />
            </View>
          );

        case 3:
          return (
            <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Work Experience</Text>
            <Text style={styles.stepDescription}>
            Add your work experience. Use bullet points for achievements.
            </Text>
            {resumeData.experience.map((exp, index) => (
              <View key={index} style={styles.sectionItem}>
              <Text style={styles.sectionLabel}>Experience {index + 1}</Text>
              <TextInput
              style={styles.input}
              placeholder="Company Name"
              placeholderTextColor="#64748B"
              value={exp.company}
              onChangeText={(text) => updateExperience(index, 'company', text)}
              />
              <TextInput
              style={styles.input}
              placeholder="Position/Title"
              placeholderTextColor="#64748B"
              value={exp.position}
              onChangeText={(text) => updateExperience(index, 'position', text)}
              />
              <TextInput
              style={styles.input}
              placeholder="Duration (e.g., Jan 2020 - Present)"
              placeholderTextColor="#64748B"
              value={exp.duration}
              onChangeText={(text) => updateExperience(index, 'duration', text)}
              />
              <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Key responsibilities and achievements (one per line)&#10;e.g.,&#10;Led development of microservices architecture&#10;Improved system performance by 40%&#10;Mentored team of 5 junior developers"
              placeholderTextColor="#64748B"
              value={exp.description}
              onChangeText={(text) => updateExperience(index, 'description', text)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              />
              </View>
            ))}
            <TouchableOpacity style={styles.addButton} onPress={addExperience}>
            <Text style={styles.addButtonText}>+ Add Another Experience</Text>
            </TouchableOpacity>
            </View>
          );

        case 4:
          return (
            <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Education</Text>
            {resumeData.education.map((edu, index) => (
              <View key={index} style={styles.sectionItem}>
              <Text style={styles.sectionLabel}>Education {index + 1}</Text>
              <TextInput
              style={styles.input}
              placeholder="Institution Name"
              placeholderTextColor="#64748B"
              value={edu.institution}
              onChangeText={(text) => updateEducation(index, 'institution', text)}
              />
              <TextInput
              style={styles.input}
              placeholder="Degree/Certification"
              placeholderTextColor="#64748B"
              value={edu.degree}
              onChangeText={(text) => updateEducation(index, 'degree', text)}
              />
              <TextInput
              style={styles.input}
              placeholder="Graduation Year (e.g., 2020)"
              placeholderTextColor="#64748B"
              value={edu.year}
              onChangeText={(text) => updateEducation(index, 'year', text)}
              />
              </View>
            ))}
            <TouchableOpacity style={styles.addButton} onPress={addEducation}>
            <Text style={styles.addButtonText}>+ Add Another Education</Text>
            </TouchableOpacity>
            </View>
          );

        case 5:
          return (
            <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Technical Skills</Text>
            <Text style={styles.stepDescription}>
            List your technical skills, separated by commas
            </Text>
            <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="e.g., JavaScript, React, Node.js, Python, AWS, Docker, PostgreSQL, REST APIs, Git, Agile/Scrum"
            placeholderTextColor="#64748B"
            value={resumeData.skills}
            onChangeText={(text) => setResumeData({ ...resumeData, skills: text })}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            />
            </View>
          );

        case 6:
          return (
            <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Projects</Text>
            <Text style={styles.stepDescription}>
            Add your notable projects (optional)
            </Text>
            {resumeData.projects.map((project, index) => (
              <View key={index} style={styles.sectionItem}>
              <Text style={styles.sectionLabel}>Project {index + 1}</Text>
              <TextInput
              style={styles.input}
              placeholder="Project Name"
              placeholderTextColor="#64748B"
              value={project.name}
              onChangeText={(text) => updateProject(index, 'name', text)}
              />
              <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Project Description"
              placeholderTextColor="#64748B"
              value={project.description}
              onChangeText={(text) => updateProject(index, 'description', text)}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              />
              <TextInput
              style={styles.input}
              placeholder="Technologies Used (e.g., React Native, Firebase)"
              placeholderTextColor="#64748B"
              value={project.technologies}
              onChangeText={(text) => updateProject(index, 'technologies', text)}
              />
              </View>
            ))}
            <TouchableOpacity style={styles.addButton} onPress={addProject}>
            <Text style={styles.addButtonText}>+ Add Another Project</Text>
            </TouchableOpacity>
            </View>
          );

        default:
          return null;
    }
  };

  return (
    <KeyboardAvoidingView
    style={styles.container}
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
    <LinearGradient colors={['#0F172A', '#1E293B']} style={styles.gradient}>
    {/* Header */}
    <View style={styles.header}>
    <TouchableOpacity onPress={onBack} style={styles.backButton}>
    <Text style={styles.backButtonText}>← Back</Text>
    </TouchableOpacity>
    <Text style={styles.headerTitle}>Resume Builder</Text>
    <View style={styles.placeholder} />
    </View>

    {/* Progress Bar */}
    <View style={styles.progressContainer}>
    <View style={styles.progressBar}>
    <View style={[styles.progressFill, { width: `${(step / 6) * 100}%` }]} />
    </View>
    <Text style={styles.progressText}>
    Step {step} of 6
    </Text>
    </View>

    {/* Content */}
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
    {renderStep()}
    </ScrollView>

    {/* Navigation Buttons */}
    <View style={styles.buttonContainer}>
    {step > 1 && (
      <TouchableOpacity
      style={[styles.navButton, styles.secondaryButton]}
      onPress={() => setStep(step - 1)}
      >
      <Text style={styles.secondaryButtonText}>Previous</Text>
      </TouchableOpacity>
    )}
    {step < 6 ? (
      <TouchableOpacity
      style={[styles.navButton, styles.primaryButton]}
      onPress={() => setStep(step + 1)}
      >
      <Text style={styles.primaryButtonText}>Next</Text>
      </TouchableOpacity>
    ) : (
      <TouchableOpacity
      style={[styles.navButton, styles.primaryButton]}
      onPress={generateResume}
      >
      <Text style={styles.primaryButtonText}>Generate Resume</Text>
      </TouchableOpacity>
    )}
    </View>
    </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: '#3B82F6',
    fontSize: 16,
    fontWeight: '600',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  placeholder: {
    width: 60,
  },
  progressContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                 borderRadius: 3,
                                 overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 3,
  },
  progressText: {
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  stepContent: {
    paddingBottom: 20,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 20,
    lineHeight: 20,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                                 borderWidth: 1,
                                 borderColor: 'rgba(255, 255, 255, 0.1)',
                                 borderRadius: 12,
                                 padding: 16,
                                 color: '#FFFFFF',
                                 fontSize: 16,
                                 marginBottom: 16,
  },
  textArea: {
    minHeight: 100,
    paddingTop: 16,
  },
  sectionItem: {
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
                                 borderRadius: 16,
                                 padding: 16,
                                 marginBottom: 16,
                                 borderWidth: 1,
                                 borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  sectionLabel: {
    color: '#3B82F6',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  addButton: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                 borderWidth: 2,
                                 borderColor: '#3B82F6',
                                 borderRadius: 12,
                                 padding: 16,
                                 alignItems: 'center',
                                 marginBottom: 16,
  },
  addButtonText: {
    color: '#3B82F6',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
  },
  navButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#3B82F6',
  },
  secondaryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                 borderWidth: 1,
                                 borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // Preview Styles
  previewScrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  resumeContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 32,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  resumeHeader: {
    alignItems: 'center',
    paddingBottom: 20,
    marginBottom: 24,
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
  },
  resumeName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  contactRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  contactItem: {
    fontSize: 11,
    color: '#1a1a1a',
    fontWeight: '400',
  },
  contactDivider: {
    fontSize: 11,
    color: '#1a1a1a',
    marginHorizontal: 6,
    fontWeight: '400',
  },
  resumeSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#000000',
    letterSpacing: 1.2,
    marginBottom: 10,
    textTransform: 'uppercase',
    borderBottomWidth: 1,
    borderBottomColor: '#000000',
    paddingBottom: 4,
  },
  sectionText: {
    fontSize: 11,
    color: '#1a1a1a',
    lineHeight: 17,
    textAlign: 'justify',
  },
  experienceItem: {
    marginBottom: 16,
  },
  experienceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  experienceLeft: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 2,
  },
  company: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1a1a1a',
    fontStyle: 'italic',
  },
  duration: {
    fontSize: 10,
    color: '#4a4a4a',
    fontWeight: '500',
    marginLeft: 12,
  },
  bulletContainer: {
    marginTop: 4,
  },
  bulletRow: {
    flexDirection: 'row',
    marginBottom: 3,
    paddingLeft: 8,
  },
  bulletPoint: {
    fontSize: 11,
    color: '#1a1a1a',
    marginRight: 8,
    marginTop: 1,
    fontWeight: '700',
  },
  bulletText: {
    flex: 1,
    fontSize: 11,
    color: '#1a1a1a',
    lineHeight: 16,
  },
  projectItem: {
    marginBottom: 14,
  },
  projectHeader: {
    marginBottom: 4,
  },
  projectTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 2,
  },
  technologies: {
    fontSize: 10,
    color: '#4a4a4a',
    fontStyle: 'italic',
    fontWeight: '500',
  },
  projectDescription: {
    fontSize: 11,
    color: '#1a1a1a',
    lineHeight: 16,
    marginTop: 3,
  },
  educationItem: {
    marginBottom: 12,
  },
  educationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  degree: {
    fontSize: 12,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 2,
  },
  institution: {
    fontSize: 11,
    color: '#1a1a1a',
    fontWeight: '500',
  },
  eduYear: {
    fontSize: 10,
    color: '#4a4a4a',
    fontWeight: '500',
    marginLeft: 12,
  },
  previewButtonContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  previewButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  downloadButton: {
    backgroundColor: '#8B5CF6',
  },
  copyButton: {
    backgroundColor: '#10B981',
  },
  shareButton: {
    backgroundColor: '#3B82F6',
  },
  previewButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
