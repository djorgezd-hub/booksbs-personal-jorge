import { createClient } from '@/lib/supabase/server'
import { type NextRequest } from 'next/server'
import { PLAN_LIMITS, type UserPlan, type QuestionType } from '@/types'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return Response.json({ error: 'unauthorized' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, exams_used_this_month')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return Response.json({ error: 'profile_not_found' }, { status: 404 })
  }

  const plan = (profile.plan || 'free') as UserPlan
  const limit = PLAN_LIMITS[plan]
  const used = profile.exams_used_this_month || 0

  if (used >= limit.exams_per_month) {
    return Response.json({ error: 'limit_reached', used, limit: limit.exams_per_month }, { status: 403 })
  }

  const body = await request.json()
  const { subject, grade, topic, questionCount, questionTypes, instructions } = body

  if (!subject || !grade || !topic || !questionCount || !questionTypes?.length) {
    return Response.json({ error: 'missing_fields' }, { status: 400 })
  }

  if (typeof questionCount !== 'number' || questionCount < 1 || questionCount > 50) {
    return Response.json({ error: 'invalid_question_count' }, { status: 400 })
  }

  const validTypes: QuestionType[] = ['multiple_choice', 'true_false', 'open', 'fill_blank']
  if (!questionTypes.every((t: string) => validTypes.includes(t as QuestionType))) {
    return Response.json({ error: 'invalid_question_types' }, { status: 400 })
  }

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    return Response.json({ error: 'ai_not_configured' }, { status: 500 })
  }

  const userPrompt = `Genera un examen escolar con las siguientes características:
- Materia: ${subject}
- Grado escolar: ${grade}
- Tema específico: ${topic}
- Número de preguntas: ${questionCount}
- Tipos de preguntas a incluir: ${questionTypes.join(', ')}
- Instrucciones adicionales: ${instructions || 'Ninguna'}

Responde ÚNICAMENTE con este JSON sin ningún texto adicional:
{
  "title": "Título del examen",
  "instructions": "Instrucciones generales para el alumno",
  "questions": [
    {
      "content": "Texto completo de la pregunta",
      "type": "multiple_choice | true_false | open | fill_blank",
      "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
      "correct_answer": "La respuesta correcta exacta",
      "explanation": "Breve explicación de por qué es correcta"
    }
  ]
}

Reglas importantes:
- Para multiple_choice: siempre 4 opciones en el array options
- Para true_false: options debe ser ["Verdadero", "Falso"]
- Para open: options debe ser null
- Para fill_blank: el texto de la pregunta debe contener ___ donde va la respuesta, options debe ser null
- correct_answer siempre debe ser texto exacto que coincida con una de las opciones (o la respuesta esperada para open y fill_blank)
- Las preguntas deben ser apropiadas para el grado escolar indicado
- El lenguaje debe ser español latino formal`

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'Eres un asistente especializado en educación. Tu única función es generar exámenes escolares en español latino. Debes responder ÚNICAMENTE con un objeto JSON válido, sin texto adicional, sin markdown, sin explicaciones.',
        },
        {
          role: 'user',
          content: userPrompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error('Groq API error:', response.status, errorText)
    return Response.json({ error: 'ai_error' }, { status: 502 })
  }

  const data = await response.json()
  const rawText = data.choices[0].message.content

  if (!rawText) {
    return Response.json({ error: 'empty_response' }, { status: 502 })
  }

  const cleaned = rawText.replace(/```json|```/g, '').trim()

  try {
    const exam = JSON.parse(cleaned)
    return Response.json(exam, { status: 200 })
  } catch {
    return Response.json({ error: 'parse_error' }, { status: 500 })
  }
}
