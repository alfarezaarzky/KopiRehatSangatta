import type { SupabaseClient } from '@supabase/supabase-js'
import type {
  Article,
  AuthUser,
  Backend,
  CafeSettings,
  GalleryPhoto,
  LoginInput,
  MenuItem,
  PinResult,
  Review,
  Unsubscribe,
} from './types'

const MENU_SELECT = '*'
const ARTICLE_SELECT = '*'
const GALLERY_SELECT = '*'
const REVIEW_SELECT = '*'

class SupabaseBackend implements Backend {
  readonly isMock = false
  private readonly client: SupabaseClient

  constructor(client: SupabaseClient) {
    this.client = client
  }

  async login(input: LoginInput): Promise<AuthUser | null> {
    const { data, error } = await this.client.auth.signInWithPassword({
      email: input.email.trim(),
      password: input.password,
    })
    if (error || !data.user) return null
    const meta = (data.user.app_metadata ?? {}) as {
      role?: string
      name?: string
    }
    return {
      id: data.user.id,
      name: meta.name ?? data.user.email?.split('@')[0] ?? 'Pengguna',
      email: data.user.email ?? input.email.trim(),
      role: meta.role === 'staff' ? 'staff' : 'admin',
    }
  }

  async logout(): Promise<void> {
    await this.client.auth.signOut()
  }

  async listMenu(): Promise<MenuItem[]> {
    const { data, error } = await this.client
      .from('menu_items')
      .select(MENU_SELECT)
      .order('category')
      .order('is_best_seller', { ascending: false })
      .order('name')
    if (error) throw new Error(error.message)
    return data as MenuItem[]
  }

  async getMenuItems(ids: string[]): Promise<MenuItem[]> {
    if (ids.length === 0) return []
    const { data, error } = await this.client
      .from('menu_items')
      .select(MENU_SELECT)
      .in('id', ids)
    if (error) throw new Error(error.message)
    return data as MenuItem[]
  }

  async adminSaveMenuItem(item: Partial<MenuItem> & { id?: string }): Promise<MenuItem> {
    const payload = { ...item }
    delete (payload as Record<string, unknown>).id
    if (item.id) {
      const { data, error } = await this.client
        .from('menu_items')
        .update({ ...payload, updated_at: new Date().toISOString() })
        .eq('id', item.id)
        .select()
        .single()
      if (error) throw new Error(error.message)
      return data as MenuItem
    }
    const { data, error } = await this.client
      .from('menu_items')
      .insert(payload)
      .select()
      .single()
    if (error) throw new Error(error.message)
    return data as MenuItem
  }

  async adminDeleteMenuItem(id: string): Promise<void> {
    const { error } = await this.client.from('menu_items').delete().eq('id', id)
    if (error) throw new Error(error.message)
  }

  async listArticles(onlyPublished = true): Promise<Article[]> {
    let query = this.client.from('articles').select(ARTICLE_SELECT)
    if (onlyPublished) query = query.eq('status', 'published')
    const { data, error } = await query.order('published_at', { ascending: false })
    if (error) throw new Error(error.message)
    return data as Article[]
  }

  async getArticleBySlug(slug: string): Promise<Article | null> {
    const { data, error } = await this.client
      .from('articles')
      .select(ARTICLE_SELECT)
      .eq('slug', slug)
      .maybeSingle()
    if (error) throw new Error(error.message)
    return data as Article | null
  }

  async adminSaveArticle(articleIn: Partial<Article> & { id?: string }): Promise<Article> {
    const payload = { ...articleIn }
    delete (payload as Record<string, unknown>).id
    if (articleIn.id) {
      const { data, error } = await this.client
        .from('articles')
        .update(payload)
        .eq('id', articleIn.id)
        .select()
        .single()
      if (error) throw new Error(error.message)
      return data as Article
    }
    const { data, error } = await this.client
      .from('articles')
      .insert(payload)
      .select()
      .single()
    if (error) throw new Error(error.message)
    return data as Article
  }

  async adminDeleteArticle(id: string): Promise<void> {
    const { error } = await this.client.from('articles').delete().eq('id', id)
    if (error) throw new Error(error.message)
  }

  async listGallery(onlyPublished = true): Promise<GalleryPhoto[]> {
    let query = this.client.from('gallery_photos').select(GALLERY_SELECT)
    if (onlyPublished) query = query.eq('status', 'published')
    const { data, error } = await query.order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return data as GalleryPhoto[]
  }

  async adminSaveGallery(photo: Partial<GalleryPhoto> & { id?: string }): Promise<GalleryPhoto> {
    const payload = { ...photo }
    delete (payload as Record<string, unknown>).id
    if (photo.id) {
      const { data, error } = await this.client
        .from('gallery_photos')
        .update(payload)
        .eq('id', photo.id)
        .select()
        .single()
      if (error) throw new Error(error.message)
      return data as GalleryPhoto
    }
    const { data, error } = await this.client
      .from('gallery_photos')
      .insert(payload)
      .select()
      .single()
    if (error) throw new Error(error.message)
    return data as GalleryPhoto
  }

  async adminDeleteGallery(id: string): Promise<void> {
    const { error } = await this.client.from('gallery_photos').delete().eq('id', id)
    if (error) throw new Error(error.message)
  }

  async listReviews(onlyPublished = true): Promise<Review[]> {
    let query = this.client.from('reviews').select(REVIEW_SELECT)
    if (onlyPublished) query = query.eq('status', 'published')
    const { data, error } = await query.order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return data as Review[]
  }

  async submitReview(input: {
    author_name: string
    rating: number
    body: string
  }): Promise<Review> {
    const { data, error } = await this.client.rpc('submit_review', {
      p_author_name: input.author_name.trim(),
      p_rating: input.rating,
      p_body: input.body.trim(),
    })
    if (error) throw new Error(error.message)
    return data as Review
  }

  async adminSetReviewStatus(id: string, status: Review['status']): Promise<void> {
    const { error } = await this.client
      .from('reviews')
      .update({ status })
      .eq('id', id)
    if (error) throw new Error(error.message)
  }

  async adminDeleteReview(id: string): Promise<void> {
    const { error } = await this.client.from('reviews').delete().eq('id', id)
    if (error) throw new Error(error.message)
  }

  async getSettings(): Promise<CafeSettings> {
    const { data, error } = await this.client
      .from('cafe_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
    if (error) throw new Error(error.message)
    return data as CafeSettings
  }

  async adminSaveSettings(settings: Partial<CafeSettings>): Promise<void> {
    const { error } = await this.client
      .from('cafe_settings')
      .update(settings)
      .eq('id', 1)
    if (error) throw new Error(error.message)
  }

  async verifyPin(pin: string): Promise<PinResult> {
    const { data, error } = await this.client.rpc('verify_pin', { p_pin: pin })
    if (error) throw new Error(error.message)
    return data as PinResult
  }

  subscribe(onChange: () => void): Unsubscribe {
    const channel = this.client
      .channel('kopi-rehat-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'menu_items' },
        () => onChange(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'articles' },
        () => onChange(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'gallery_photos' },
        () => onChange(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reviews' },
        () => onChange(),
      )
      .subscribe()

    return () => {
      void this.client.removeChannel(channel)
    }
  }
}

export function createSupabaseBackend(client: SupabaseClient): Backend {
  return new SupabaseBackend(client)
}
