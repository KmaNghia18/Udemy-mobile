import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert, FlatList, Dimensions } from 'react-native';
import { Text, RadioButton } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, router } from 'expo-router';
import { useGetQuizQuery, useSubmitQuizMutation } from '../../src/features/quiz/quizApi';
import { getAssetUrl } from '../../src/constants/api';
import { Image } from 'expo-image';
import { Colors, Spacing, Radius, FontSize } from '../../src/constants/theme';
import Toast from 'react-native-toast-message';

export default function QuizScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId: string }>();
  const { data, isLoading } = useGetQuizQuery(lessonId!);
  const [submitQuiz, { isLoading: submitting }] = useSubmitQuizMutation();
  const questions = data?.data || [];
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ score: number; passed: boolean; correctAnswers: number; totalQuestions: number } | null>(null);

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      Toast.show({ type: 'error', text1: 'Vui lòng trả lời tất cả câu hỏi' });
      return;
    }
    try {
      const answersArr = Object.entries(answers).map(([questionId, answerId]) => ({ questionId, answerId }));
      const res = await submitQuiz({ lessonId: lessonId!, answers: answersArr }).unwrap();
      const attempt = res.data;
      // Backend returns score as raw correct count, totalQuestions as total
      const correctAnswers = attempt.score;
      const totalQ = attempt.totalQuestions;
      const pct = totalQ > 0 ? Math.round((correctAnswers / totalQ) * 100) : 0;
      setResult({ score: pct, correctAnswers, totalQuestions: totalQ, passed: pct >= 70 });
    } catch (err: any) {
      Toast.show({ type: 'error', text1: err?.data?.message || 'Lỗi gửi bài' });
    }
  };

  if (isLoading) {
    return <View style={s.center}><Text style={{ color: Colors.textMuted }}>Đang tải quiz...</Text></View>;
  }

  if (questions.length === 0) {
    return (
      <View style={s.container}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
          <Text style={s.title}>📝 Quiz</Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={s.center}>
          <Ionicons name="document-text-outline" size={64} color={Colors.textMuted} />
          <Text style={{ color: Colors.textMuted }}>Bài học này chưa có quiz</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
        <Text style={s.title}>📝 Quiz ({questions.length} câu)</Text>
        <View style={{ width: 22 }} />
      </View>

      {result ? (
        <View style={s.resultBox}>
          <Ionicons name={result.passed ? 'trophy' : 'sad-outline'} size={64} color={result.passed ? Colors.star : Colors.error} />
          <Text style={s.resultScore}>{result.score}%</Text>
          <Text style={s.resultLabel}>{result.correctAnswers}/{result.totalQuestions} câu đúng</Text>
          <Text style={[s.resultStatus, { color: result.passed ? Colors.success : Colors.error }]}>
            {result.passed ? '🎉 Đạt!' : '❌ Chưa đạt'}
          </Text>
          <TouchableOpacity onPress={() => { setResult(null); setAnswers({}); }} style={s.retryBtn}>
            <Text style={s.retryText}>Làm lại</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: Spacing.lg, paddingBottom: 100 }}>
          {questions.map((q, idx) => (
            <View key={q.id} style={s.qCard}>
              <Text style={s.qNum}>Câu {idx + 1}</Text>
              <Text style={s.qText}>{q.question}</Text>
              {q.imageUrl && (
                <Image source={{ uri: getAssetUrl(q.imageUrl)! }} style={s.qImage}
                  contentFit="contain" transition={200} />
              )}
              {q.answers.map(opt => (
                <TouchableOpacity key={opt.id} style={[s.optionRow, answers[q.id] === opt.id && s.optionSelected]}
                  onPress={() => setAnswers(prev => ({ ...prev, [q.id]: opt.id }))}>
                  <RadioButton value={opt.id} status={answers[q.id] === opt.id ? 'checked' : 'unchecked'}
                    color={Colors.primary} uncheckedColor={Colors.textMuted} onPress={() => setAnswers(prev => ({ ...prev, [q.id]: opt.id }))} />
                  <Text style={s.optionText}>{opt.content}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </ScrollView>
      )}

      {!result && (
        <View style={s.bottomBar}>
          <Text style={s.answered}>{Object.keys(answers).length}/{questions.length} đã trả lời</Text>
          <TouchableOpacity onPress={handleSubmit} disabled={submitting} activeOpacity={0.8}>
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={s.submitBtn}>
              <Text style={s.submitText}>{submitting ? 'Đang nộp...' : 'Nộp bài'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 55, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md },
  title: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  qCard: { backgroundColor: Colors.surface, borderRadius: Radius.md, padding: Spacing.base, marginBottom: Spacing.md },
  qNum: { fontSize: FontSize.xs, fontWeight: '700', color: Colors.primary, marginBottom: 4 },
  qText: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text, marginBottom: Spacing.md, lineHeight: 22 },
  qImage: { width: '100%', height: 180, borderRadius: Radius.md, marginBottom: Spacing.md, backgroundColor: Colors.surfaceLight },
  optionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, borderRadius: Radius.sm, marginBottom: 2 },
  optionSelected: { backgroundColor: 'rgba(102,126,234,0.12)' },
  optionText: { fontSize: FontSize.md, color: Colors.text, flex: 1 },
  bottomBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderTopWidth: 0.5, borderTopColor: Colors.border },
  answered: { fontSize: FontSize.sm, color: Colors.textSecondary },
  submitBtn: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: Radius.lg },
  submitText: { color: '#fff', fontWeight: '700', fontSize: FontSize.md },
  resultBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
  resultScore: { fontSize: 48, fontWeight: '800', color: Colors.text },
  resultLabel: { fontSize: FontSize.lg, color: Colors.textSecondary },
  resultStatus: { fontSize: FontSize.xl, fontWeight: '700' },
  retryBtn: { backgroundColor: Colors.primary, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: Radius.lg, marginTop: Spacing.md },
  retryText: { color: '#fff', fontWeight: '700' },
});
