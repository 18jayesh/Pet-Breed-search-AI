import axios from 'axios';

// In production behind Nginx reverse proxy, relative '/api/v1' is used automatically.
// In Vite development, defaults to backend at localhost:5000.
const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api/v1' : 'http://localhost:5000/api/v1');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  withCredentials: true,
});

function extractApiError(err, fallbackMsg = 'Request failed. Please try again.') {
  if (err.response) {
    const errorData = err.response.data?.error || {};
    return errorData.message || err.response.data?.message || fallbackMsg;
  }
  if (err.request) {
    return 'Could not connect to the What Is My Pet Breed backend server.';
  }
  return err.message || fallbackMsg;
}

export async function analyzePetImage(file, petType = 'any') {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('petType', petType);

  try {
    const response = await apiClient.post('/pet/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (err) {
    if (err.response) {
      const errorData = err.response.data?.error || {};
      const status = err.response.status;

      if (status === 429) {
        throw new Error(errorData.message || 'Too many image analysis requests. Please try again later.');
      }

      if (status === 413) {
        throw new Error('Image file is too large. Maximum supported size is 5 MB.');
      }

      if (status === 503 && errorData.code === 'GEMINI_KEY_MISSING') {
        throw new Error('Gemini API key is not configured on the backend server. Please configure GEMINI_API_KEY.');
      }

      throw new Error(errorData.message || `Analysis failed (${status}): ${err.response.statusText}`);
    } else if (err.request) {
      throw new Error('Could not connect to the What Is My Pet Breed backend server. Please verify the backend is running.');
    } else {
      throw new Error(err.message || 'An unexpected error occurred.');
    }
  }
}

export async function checkServerStatus() {
  try {
    const response = await apiClient.get('/health/ready');
    return response.data;
  } catch (err) {
    return {
      status: 'offline',
      geminiConfigured: false,
      error: err.message,
    };
  }
}

// ============================================================
// PUBLIC CMS / BLOGS / CONTACT APIs
// ============================================================

export async function fetchCmsBootstrap() {
  const res = await apiClient.get('/cms/bootstrap');
  return res.data;
}

export async function fetchPublicSitemap() {
  try {
    const res = await apiClient.get('/cms/sitemap-data');
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to load sitemap data.'));
  }
}

export async function fetchPublicBlogs({ category = '', q = '' } = {}) {
  try {
    const res = await apiClient.get('/cms/blogs', { params: { category, q } });
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to load blog posts.'));
  }
}

export async function fetchPublicBlogBySlug(slug) {
  try {
    const res = await apiClient.get(`/cms/blogs/${encodeURIComponent(slug)}`);
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Blog article not found.'));
  }
}

export async function submitContactForm(payload) {
  try {
    const res = await apiClient.post('/cms/contact', payload);
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to send message.'));
  }
}

// ============================================================
// ADMIN AUTH APIs (Single Role: admin)
// ============================================================

export async function adminLogin(email, password) {
  try {
    const res = await apiClient.post('/auth/login', { email, password });
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Invalid login credentials.'));
  }
}

export async function adminLogout() {
  try {
    const res = await apiClient.post('/auth/logout');
    return res.data;
  } catch {
    return { success: true };
  }
}

export async function fetchAdminSession() {
  try {
    const res = await apiClient.get('/auth/session');
    return res.data;
  } catch {
    return { success: true, authenticated: false, admin: null };
  }
}

export async function fetchCurrentAdmin() {
  try {
    const res = await apiClient.get('/auth/me');
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Not authenticated.'));
  }
}

export async function changeAdminPassword(payload) {
  try {
    const res = await apiClient.post('/auth/change-password', payload);
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Could not change password.'));
  }
}

export async function updateAdminAccount(payload) {
  try {
    const res = await apiClient.put('/auth/account', payload);
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Could not update admin account.'));
  }
}

// ============================================================
// ADMIN CMS APIs
// ============================================================

export async function adminFetchPages() {
  try {
    const res = await apiClient.get('/admin/pages');
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to load page settings.'));
  }
}

export async function adminUpdatePage(pageKey, payload) {
  try {
    const res = await apiClient.put(`/admin/pages/${encodeURIComponent(pageKey)}`, payload);
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to update page configuration.'));
  }
}

export async function adminFetchGlobal() {
  try {
    const res = await apiClient.get('/admin/global');
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to fetch global settings.'));
  }
}

export async function adminUpdateGlobal(payload) {
  try {
    const res = await apiClient.put('/admin/global', payload);
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to update global code/schema settings.'));
  }
}

export async function adminFetchBlogs() {
  try {
    const res = await apiClient.get('/admin/blogs');
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to load blogs.'));
  }
}

export async function adminCreateBlog(payload) {
  try {
    const res = await apiClient.post('/admin/blogs', payload);
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to create blog post.'));
  }
}

export async function adminUpdateBlog(id, payload) {
  try {
    const res = await apiClient.put(`/admin/blogs/${id}`, payload);
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to update blog post.'));
  }
}

export async function adminDeleteBlog(id) {
  try {
    const res = await apiClient.delete(`/admin/blogs/${id}`);
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to delete blog post.'));
  }
}

export async function adminFetchMessages() {
  try {
    const res = await apiClient.get('/admin/messages');
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to load contact messages.'));
  }
}

export async function adminUpdateMessageStatus(id, status) {
  try {
    const res = await apiClient.patch(`/admin/messages/${id}`, { status });
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to update message status.'));
  }
}

export async function adminDeleteMessage(id) {
  try {
    const res = await apiClient.delete(`/admin/messages/${id}`);
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to delete message.'));
  }
}

export async function adminFetchSeoFiles() {
  try {
    const res = await apiClient.get('/admin/seo-files');
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to load sitemap & robots.txt settings.'));
  }
}

export async function adminUpdateSeoFiles(payload) {
  try {
    const res = await apiClient.put('/admin/seo-files', payload);
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, 'Failed to save sitemap & robots.txt settings.'));
  }
}
