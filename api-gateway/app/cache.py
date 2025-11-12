from cachetools import TTLCache

local_pref_cache = TTLCache(maxsize=5000, ttl=300)
template_exists_cache = TTLCache(maxsize=1000, ttl=600)