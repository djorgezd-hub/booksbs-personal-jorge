import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from '@react-pdf/renderer'
import type { Exam, Question } from '@/types'

const styles = StyleSheet.create({
  page: {
    paddingTop: 50,
    paddingBottom: 60,
    paddingHorizontal: 50,
    fontFamily: 'Helvetica',
    fontSize: 11,
    color: '#1a1a1a',
  },
  header: {
    marginBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#4F46E5',
    paddingBottom: 12,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 4,
    color: '#111827',
  },
  subtitle: {
    fontSize: 10,
    color: '#4B5563',
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    fontSize: 9,
    color: '#6B7280',
  },
  metaField: {
    flexDirection: 'row',
    gap: 4,
  },
  metaLabel: {
    fontFamily: 'Helvetica-Bold',
  },
  instructions: {
    backgroundColor: '#F9FAFB',
    borderLeftWidth: 3,
    borderLeftColor: '#4F46E5',
    padding: 8,
    marginBottom: 16,
    fontSize: 10,
    color: '#374151',
  },
  questionContainer: {
    marginBottom: 14,
  },
  questionHeader: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 4,
  },
  questionNumber: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 11,
    color: '#4F46E5',
    minWidth: 24,
  },
  questionContent: {
    fontSize: 11,
    color: '#111827',
    flex: 1,
    lineHeight: 1.5,
  },
  optionsContainer: {
    marginLeft: 30,
    marginTop: 4,
  },
  option: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 3,
    alignItems: 'flex-start',
  },
  optionLetter: {
    fontSize: 10,
    color: '#4B5563',
    minWidth: 16,
    fontFamily: 'Helvetica-Bold',
  },
  optionText: {
    fontSize: 10,
    color: '#374151',
    flex: 1,
  },
  answerLine: {
    marginLeft: 30,
    marginTop: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#D1D5DB',
    borderBottomStyle: 'dashed',
    height: 20,
  },
  fillBlankAnswer: {
    marginLeft: 30,
    marginTop: 4,
    fontSize: 10,
    color: '#6B7280',
  },
  versionBadge: {
    position: 'absolute',
    top: 50,
    right: 50,
    backgroundColor: '#4F46E5',
    color: 'white',
    padding: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 50,
    right: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 8,
    color: '#9CA3AF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 6,
  },
  nameScoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 20,
  },
  nameField: {
    flex: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    paddingBottom: 2,
    fontSize: 10,
    color: '#6B7280',
  },
  scoreField: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    paddingBottom: 2,
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'right',
  },
})

const LETTERS = ['A', 'B', 'C', 'D', 'E']

interface ExamenPDFProps {
  exam: Exam
  questions: Question[]
  versionLabel?: string
}

export function ExamenPDF({ exam, questions, versionLabel }: ExamenPDFProps) {
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {versionLabel && (
          <Text style={styles.versionBadge}>Versión {versionLabel}</Text>
        )}

        <View style={styles.header}>
          <Text style={styles.title}>{exam.title}</Text>
          <Text style={styles.subtitle}>{exam.subject} — {exam.grade}</Text>
          <Text style={styles.subtitle}>Tema: {exam.topic}</Text>
          <View style={styles.metaRow}>
            <View style={styles.metaField}>
              <Text style={styles.metaLabel}>Total de preguntas:</Text>
              <Text> {questions.length}</Text>
            </View>
            <View style={styles.metaField}>
              <Text style={styles.metaLabel}>Fecha:</Text>
              <Text> ___________________</Text>
            </View>
          </View>
        </View>

        <View style={styles.nameScoreRow}>
          <Text style={styles.nameField}>Nombre: ________________________________</Text>
          <Text style={styles.scoreField}>Calificación: _______</Text>
        </View>

        {exam.instructions && (
          <View style={styles.instructions}>
            <Text>{exam.instructions}</Text>
          </View>
        )}

        {questions.map((question, index) => (
          <View key={question.id} style={styles.questionContainer} wrap={false}>
            <View style={styles.questionHeader}>
              <Text style={styles.questionNumber}>{index + 1}.</Text>
              <Text style={styles.questionContent}>{question.content}</Text>
            </View>

            {question.options && question.options.length > 0 && (
              <View style={styles.optionsContainer}>
                {question.options.map((option, optIndex) => (
                  <View key={optIndex} style={styles.option}>
                    <Text style={styles.optionLetter}>{LETTERS[optIndex]})</Text>
                    <Text style={styles.optionText}>{option}</Text>
                  </View>
                ))}
              </View>
            )}

            {question.type === 'open' && (
              <>
                <View style={styles.answerLine} />
                <View style={styles.answerLine} />
                <View style={styles.answerLine} />
              </>
            )}

            {question.type === 'fill_blank' && (
              <Text style={styles.fillBlankAnswer}>
                Respuesta: ___________________________
              </Text>
            )}
          </View>
        ))}

        <View style={styles.footer} fixed>
          <Text>EduGen — Generado con IA</Text>
          <Text render={({ pageNumber, totalPages }) =>
            `Página ${pageNumber} de ${totalPages}`
          } />
        </View>
      </Page>
    </Document>
  )
}
