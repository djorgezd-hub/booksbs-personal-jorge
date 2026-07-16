import Stripe from 'stripe'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: Request) {
  const body = await request.text()
  const headersList = await headers()
  const signature = headersList.get('stripe-signature')

  if (!signature) {
    console.log('ERROR: Sin firma de Stripe')
    return NextResponse.json({ error: 'Sin firma' }, { status: 400 })
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error) {
    console.log('ERROR verificando webhook:', error)
    return NextResponse.json({ error: 'Webhook inválido' }, { status: 400 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  console.log('Evento recibido:', event.type)

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session

    console.log('Session ID:', session.id)
    console.log('Session metadata:', JSON.stringify(session.metadata))
    console.log('Session customer:', session.customer)
    console.log('Session subscription:', session.subscription)

    const userId = session.metadata?.supabase_user_id

    if (!userId) {
      console.log('ERROR: No hay supabase_user_id en metadata')
      
      // Intentar buscar por customer ID
      if (session.customer) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('id, email')
          .eq('stripe_customer_id', session.customer as string)
          .single()
        
        console.log('Perfil encontrado por customer_id:', JSON.stringify(profile))
        
        if (profile) {
          const { error: updateError } = await supabase
            .from('profiles')
            .update({ plan: 'maestro' })
            .eq('id', profile.id)
          
          console.log('Update por customer_id error:', updateError)
          console.log('Update por customer_id exitoso para:', profile.email)
        }
      }
      
      return NextResponse.json({ received: true })
    }

    console.log('Actualizando usuario:', userId)

    const { data, error } = await supabase
      .from('profiles')
      .update({ plan: 'maestro' })
      .eq('id', userId)
      .select()

    console.log('Resultado update:', JSON.stringify(data))
    console.log('Error update:', JSON.stringify(error))
  }

  if (event.type === 'customer.subscription.updated') {
    const subscription = event.data.object as Stripe.Subscription
    const userId = subscription.metadata?.supabase_user_id

    if (userId) {
      const isActive = subscription.status === 'active'
      await supabase
        .from('profiles')
        .update({ plan: isActive ? 'maestro' : 'free' })
        .eq('id', userId)
    } else if (subscription.customer) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('stripe_customer_id', subscription.customer as string)
        .single()

      if (profile) {
        const isActive = subscription.status === 'active'
        await supabase
          .from('profiles')
          .update({ plan: isActive ? 'maestro' : 'free' })
          .eq('id', profile.id)
      }
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription
    
    if (subscription.customer) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('stripe_customer_id', subscription.customer as string)
        .single()

      if (profile) {
        await supabase
          .from('profiles')
          .update({ plan: 'free' })
          .eq('id', profile.id)
      }
    }
  }

  return NextResponse.json({ received: true })
}
