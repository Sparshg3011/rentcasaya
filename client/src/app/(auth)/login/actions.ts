'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { createClient } from '@/utils/supabase/server'

export async function login(formData: FormData) {
  const supabase = await createClient()

  // type-casting here for convenience
  // in practice, you should validate your inputs
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    redirect('/error')
  }

  // Force revalidation of all pages
  revalidatePath('/', 'layout')
  
  // Redirect with a search parameter to force client reload
  redirect('/?reload=true')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const userType = formData.get('userType') as string
  const isLandlord = userType === 'landlord'

  // First sign up the user
  const { data: { user }, error: signUpError } = await supabase.auth.signUp(data)

  if (signUpError) {
    redirect('/error')
  }

  if (user) {
    // Insert the user type into a profiles table
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: user.id,
          is_landlord: isLandlord,
          email: data.email
        }
      ])

    if (profileError) {
      console.error('Error creating profile:', profileError)
      redirect('/error')
    }
  }

  // Then automatically sign them in
  const { error: signInError } = await supabase.auth.signInWithPassword(data)

  if (signInError) {
    redirect('/error')
  }

  revalidatePath('/', 'layout')
  redirect('/?reload=true')
}