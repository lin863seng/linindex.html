// 智能搜索模块
class SmartSearch {
    constructor() {
        this.searchHistory = this.loadSearchHistory();
        this.userDatabase = this.loadUserDatabase();
        this.searchFilters = {
            platform: 'both',
            keywords: [],
            location: '',
            ageRange: { min: 18, max: 65 },
            interests: [],
            gender: 'all',
            activityLevel: 'all',
            followerRange: { min: 0, max: 1000000 }
        };
        this.searchResults = [];
        this.isSearching = false;
        this.initializeSearchEngine();
    }

    // 初始化搜索引擎
    initializeSearchEngine() {
        // 预加载用户数据
        this.preloadUserData();
        
        // 初始化搜索算法
        this.initializeAlgorithms();
    }

    // 预加载用户数据（模拟数据）
    preloadUserData() {
        if (this.userDatabase.length === 0) {
            this.userDatabase = this.generateMockUserData(1000);
            this.saveUserDatabase();
        }
    }

    // 生成模拟用户数据
    generateMockUserData(count) {
        const users = [];
        const names = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴'];
        const surnames = ['伟', '芳', '娜', '敏', '静', '丽', '强', '磊', '军', '洋', '勇', '艳', '杰', '涛', '明', '超', '秀英', '霞', '平', '刚'];
        const cities = ['北京', '上海', '广州', '深圳', '杭州', '南京', '武汉', '成都', '西安', '重庆'];
        const interests = ['创业', '投资', '营销', '电商', '科技', '金融', '教育', '健康', '旅游', '美食', '音乐', '运动', '读书', '摄影'];
        const occupations = ['企业家', '投资人', '营销专家', '产品经理', '技术总监', '销售经理', '运营专员', '设计师', '咨询师', '自由职业者'];

        for (let i = 0; i < count; i++) {
            const name = names[Math.floor(Math.random() * names.length)] + surnames[Math.floor(Math.random() * surnames.length)];
            const age = 18 + Math.floor(Math.random() * 47);
            const city = cities[Math.floor(Math.random() * cities.length)];
            const userInterests = this.getRandomItems(interests, 2 + Math.floor(Math.random() * 4));
            const occupation = occupations[Math.floor(Math.random() * occupations.length)];
            const platform = Math.random() > 0.5 ? 'wechat' : 'douyin';
            
            users.push({
                id: `user_${i + 1}`,
                name: name,
                avatar: name.charAt(0),
                age: age,
                gender: Math.random() > 0.5 ? 'male' : 'female',
                location: city,
                platform: platform,
                occupation: occupation,
                interests: userInterests,
                followers: Math.floor(Math.random() * 10000),
                following: Math.floor(Math.random() * 1000),
                posts: Math.floor(Math.random() * 500),
                activityLevel: this.getRandomActivityLevel(),
                lastActive: this.getRandomDate(30), // 最近30天内
                bio: this.generateBio(occupation, userInterests),
                contactable: Math.random() > 0.2, // 80%可联系
                addProbability: Math.random(), // 添加成功概率
                tags: this.generateTags(occupation, userInterests, city)
            });
        }

        return users;
    }

    // 获取随机项目
    getRandomItems(array, count) {
        const shuffled = array.sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    // 获取随机活跃度
    getRandomActivityLevel() {
        const levels = ['low', 'medium', 'high', 'very_high'];
        const weights = [0.2, 0.4, 0.3, 0.1];
        const random = Math.random();
        let sum = 0;
        
        for (let i = 0; i < weights.length; i++) {
            sum += weights[i];
            if (random <= sum) {
                return levels[i];
            }
        }
        return 'medium';
    }

    // 获取随机日期
    getRandomDate(daysBack) {
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * daysBack));
        // 返回精确到分钟的时间格式
        return date.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // 生成个人简介
    generateBio(occupation, interests) {
        const templates = [
            `${occupation} | 专注于${interests.slice(0, 2).join('、')}`,
            `${interests[0]}爱好者 | ${occupation}`,
            `分享${interests[0]}经验 | ${occupation} | 欢迎交流`,
            `${occupation} | ${interests.join('、')}达人`,
            `专业${occupation} | 热爱${interests[0]}和${interests[1] || '生活'}`
        ];
        return templates[Math.floor(Math.random() * templates.length)];
    }

    // 生成标签
    generateTags(occupation, interests, city) {
        const tags = [occupation, city, ...interests];
        // 添加一些随机标签
        const extraTags = ['活跃用户', '意见领袖', '行业专家', '内容创作者', '社交达人'];
        if (Math.random() > 0.7) {
            tags.push(extraTags[Math.floor(Math.random() * extraTags.length)]);
        }
        return tags;
    }

    // 初始化搜索算法
    initializeAlgorithms() {
        // 关键词匹配权重
        this.keywordWeights = {
            name: 0.3,
            bio: 0.4,
            occupation: 0.5,
            interests: 0.6,
            tags: 0.7
        };

        // 用户质量评分权重
        this.qualityWeights = {
            followers: 0.2,
            activityLevel: 0.3,
            posts: 0.1,
            addProbability: 0.4
        };
    }

    // 执行搜索
    async performSearch(filters = null) {
        if (this.isSearching) {
            throw new Error('搜索正在进行中，请稍候');
        }

        this.isSearching = true;
        this.searchFilters = { ...this.searchFilters, ...(filters || {}) };

        try {
            // 显示搜索进度
            this.updateSearchProgress(0, '开始搜索...');

            // 第一步：基础筛选
            this.updateSearchProgress(20, '应用基础筛选条件...');
            let candidates = this.applyBasicFilters(this.userDatabase);

            // 第二步：关键词匹配
            this.updateSearchProgress(40, '执行关键词匹配...');
            candidates = this.applyKeywordMatching(candidates);

            // 第三步：智能排序
            this.updateSearchProgress(60, '智能排序结果...');
            candidates = this.applyIntelligentRanking(candidates);

            // 第四步：去重和优化
            this.updateSearchProgress(80, '优化搜索结果...');
            candidates = this.optimizeResults(candidates);

            // 第五步：最终处理
            this.updateSearchProgress(100, '搜索完成');
            this.searchResults = candidates.slice(0, 50); // 限制结果数量

            // 保存搜索历史
            this.saveSearchHistory();

            return {
                success: true,
                results: this.searchResults,
                total: candidates.length,
                filters: this.searchFilters
            };

        } catch (error) {
            console.error('搜索失败:', error);
            return {
                success: false,
                error: error.message,
                results: []
            };
        } finally {
            this.isSearching = false;
        }
    }

    // 应用基础筛选
    applyBasicFilters(users) {
        return users.filter(user => {
            // 平台筛选
            if (this.searchFilters.platform !== 'both' && user.platform !== this.searchFilters.platform) {
                return false;
            }

            // 年龄筛选
            if (user.age < this.searchFilters.ageRange.min || user.age > this.searchFilters.ageRange.max) {
                return false;
            }

            // 地理位置筛选
            if (this.searchFilters.location && !user.location.includes(this.searchFilters.location)) {
                return false;
            }

            // 性别筛选
            if (this.searchFilters.gender !== 'all' && user.gender !== this.searchFilters.gender) {
                return false;
            }

            // 活跃度筛选
            if (this.searchFilters.activityLevel !== 'all' && user.activityLevel !== this.searchFilters.activityLevel) {
                return false;
            }

            // 粉丝数筛选
            if (user.followers < this.searchFilters.followerRange.min || 
                user.followers > this.searchFilters.followerRange.max) {
                return false;
            }

            // 可联系性筛选
            if (!user.contactable) {
                return false;
            }

            return true;
        });
    }

    // 应用关键词匹配
    applyKeywordMatching(users) {
        if (!this.searchFilters.keywords || this.searchFilters.keywords.length === 0) {
            return users.map(user => ({ ...user, relevanceScore: 0.5 }));
        }

        return users.map(user => {
            let score = 0;
            const keywords = this.searchFilters.keywords;

            // 姓名匹配
            keywords.forEach(keyword => {
                if (user.name.includes(keyword)) {
                    score += this.keywordWeights.name;
                }
            });

            // 简介匹配
            keywords.forEach(keyword => {
                if (user.bio.includes(keyword)) {
                    score += this.keywordWeights.bio;
                }
            });

            // 职业匹配
            keywords.forEach(keyword => {
                if (user.occupation.includes(keyword)) {
                    score += this.keywordWeights.occupation;
                }
            });

            // 兴趣匹配
            const matchingInterests = user.interests.filter(interest => 
                keywords.some(keyword => interest.includes(keyword))
            );
            score += matchingInterests.length * this.keywordWeights.interests;

            // 标签匹配
            const matchingTags = user.tags.filter(tag => 
                keywords.some(keyword => tag.includes(keyword))
            );
            score += matchingTags.length * this.keywordWeights.tags;

            return { ...user, relevanceScore: Math.min(score, 1) };
        }).filter(user => user.relevanceScore > 0.1); // 过滤相关性太低的用户
    }

    // 应用智能排序
    applyIntelligentRanking(users) {
        return users.map(user => {
            // 计算质量分数
            let qualityScore = 0;

            // 粉丝数评分（归一化）
            qualityScore += (Math.min(user.followers, 10000) / 10000) * this.qualityWeights.followers;

            // 活跃度评分
            const activityScores = { low: 0.2, medium: 0.5, high: 0.8, very_high: 1.0 };
            qualityScore += activityScores[user.activityLevel] * this.qualityWeights.activityLevel;

            // 发帖数评分（归一化）
            qualityScore += (Math.min(user.posts, 500) / 500) * this.qualityWeights.posts;

            // 添加成功概率
            qualityScore += user.addProbability * this.qualityWeights.addProbability;

            // 综合评分
            const finalScore = (user.relevanceScore * 0.6) + (qualityScore * 0.4);

            return { ...user, qualityScore, finalScore };
        }).sort((a, b) => b.finalScore - a.finalScore);
    }

    // 优化结果
    optimizeResults(users) {
        // 去重（基于用户ID）
        const uniqueUsers = users.filter((user, index, self) => 
            index === self.findIndex(u => u.id === user.id)
        );

        // 多样性优化（确保结果包含不同类型的用户）
        return this.diversifyResults(uniqueUsers);
    }

    // 结果多样性优化
    diversifyResults(users) {
        const diversified = [];
        const usedOccupations = new Set();
        const usedLocations = new Set();

        // 首先添加高分用户
        users.slice(0, 10).forEach(user => {
            diversified.push(user);
            usedOccupations.add(user.occupation);
            usedLocations.add(user.location);
        });

        // 然后添加多样性用户
        users.slice(10).forEach(user => {
            if (diversified.length >= 50) return;

            const occupationDiversity = !usedOccupations.has(user.occupation);
            const locationDiversity = !usedLocations.has(user.location);

            if (occupationDiversity || locationDiversity || diversified.length < 30) {
                diversified.push(user);
                usedOccupations.add(user.occupation);
                usedLocations.add(user.location);
            }
        });

        return diversified;
    }

    // 更新搜索进度
    updateSearchProgress(percentage, message) {
        // 触发进度更新事件
        window.dispatchEvent(new CustomEvent('searchProgress', {
            detail: { percentage, message }
        }));
    }

    // 获取搜索建议
    getSearchSuggestions(query) {
        const suggestions = [];
        const commonKeywords = ['创业', '投资', '营销', '电商', '科技', '金融', '教育', '健康'];
        const commonLocations = ['北京', '上海', '广州', '深圳', '杭州', '南京'];
        const commonOccupations = ['企业家', '投资人', '营销专家', '产品经理', '技术总监'];

        // 关键词建议
        commonKeywords.forEach(keyword => {
            if (keyword.includes(query) || query.includes(keyword)) {
                suggestions.push({ type: 'keyword', value: keyword, label: `关键词: ${keyword}` });
            }
        });

        // 地点建议
        commonLocations.forEach(location => {
            if (location.includes(query) || query.includes(location)) {
                suggestions.push({ type: 'location', value: location, label: `地点: ${location}` });
            }
        });

        // 职业建议
        commonOccupations.forEach(occupation => {
            if (occupation.includes(query) || query.includes(occupation)) {
                suggestions.push({ type: 'occupation', value: occupation, label: `职业: ${occupation}` });
            }
        });

        return suggestions.slice(0, 10);
    }

    // 保存搜索历史
    saveSearchHistory() {
        const historyItem = {
            id: Date.now(),
            filters: { ...this.searchFilters },
            resultCount: this.searchResults.length,
            timestamp: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        this.searchHistory.unshift(historyItem);
        this.searchHistory = this.searchHistory.slice(0, 20); // 保留最近20次搜索

        try {
            localStorage.setItem('search_history', JSON.stringify(this.searchHistory));
        } catch (e) {
            console.error('Failed to save search history:', e);
        }
    }

    // 加载搜索历史
    loadSearchHistory() {
        try {
            const saved = localStorage.getItem('search_history');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error('Failed to load search history:', e);
            return [];
        }
    }

    // 保存用户数据库
    saveUserDatabase() {
        try {
            // 只保存部分数据以节省空间
            const lightweightData = this.userDatabase.map(user => ({
                id: user.id,
                name: user.name,
                platform: user.platform,
                location: user.location,
                occupation: user.occupation,
                interests: user.interests
            }));
            localStorage.setItem('user_database', JSON.stringify(lightweightData));
        } catch (e) {
            console.error('Failed to save user database:', e);
        }
    }

    // 加载用户数据库
    loadUserDatabase() {
        try {
            const saved = localStorage.getItem('user_database');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error('Failed to load user database:', e);
            return [];
        }
    }

    // 获取搜索结果
    getSearchResults() {
        return this.searchResults;
    }

    // 获取搜索历史
    getSearchHistory() {
        return this.searchHistory;
    }

    // 清空搜索结果
    clearSearchResults() {
        this.searchResults = [];
    }

    // 导出搜索结果
    exportSearchResults(format = 'json') {
        const data = {
            timestamp: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            }),
            filters: this.searchFilters,
            results: this.searchResults.map(user => ({
                name: user.name,
                platform: user.platform,
                location: user.location,
                occupation: user.occupation,
                bio: user.bio,
                relevanceScore: user.relevanceScore,
                finalScore: user.finalScore
            }))
        };

        if (format === 'csv') {
            return this.convertToCSV(data.results);
        }

        return JSON.stringify(data, null, 2);
    }

    // 转换为CSV格式
    convertToCSV(data) {
        if (data.length === 0) return '';

        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => `"${row[header]}"`).join(','))
        ].join('\n');

        return csvContent;
    }
}

// 全局搜索引擎实例
let smartSearch;

// 初始化搜索引擎
document.addEventListener('DOMContentLoaded', function() {
    smartSearch = new SmartSearch();
    
    // 监听搜索进度事件
    window.addEventListener('searchProgress', function(event) {
        updateSearchProgressUI(event.detail.percentage, event.detail.message);
    });
});

// 更新搜索进度UI
function updateSearchProgressUI(percentage, message) {
    const progressBar = document.querySelector('#searchProgress .progress-fill');
    const statusText = document.getElementById('searchStatus');
    
    if (progressBar) {
        progressBar.style.width = percentage + '%';
    }
    
    if (statusText) {
        statusText.textContent = message;
    }
}

// 重写搜索函数
function startSearch() {
    const platform = document.getElementById('searchPlatform').value;
    const keywords = document.getElementById('searchKeywords').value.split(',').map(k => k.trim()).filter(k => k);
    const location = document.getElementById('searchLocation').value;
    const ageMin = parseInt(document.getElementById('ageMin').value) || 18;
    const ageMax = parseInt(document.getElementById('ageMax').value) || 65;
    const interests = document.getElementById('interestTags').value.split(',').map(i => i.trim()).filter(i => i);
    
    if (keywords.length === 0) {
        alert('请输入至少一个搜索关键词');
        return;
    }
    
    const filters = {
        platform: platform,
        keywords: keywords,
        location: location,
        ageRange: { min: ageMin, max: ageMax },
        interests: interests
    };
    
    // 显示搜索进度
    const searchButton = event.target;
    const originalText = searchButton.textContent;
    searchButton.textContent = '搜索中...';
    searchButton.disabled = true;
    
    smartSearch.performSearch(filters).then(result => {
        if (result.success) {
            displaySearchResults(result.results);
            alert(`搜索完成！找到 ${result.results.length} 个匹配用户`);
        } else {
            alert('搜索失败: ' + result.error);
        }
    }).finally(() => {
        searchButton.textContent = originalText;
        searchButton.disabled = false;
    });
}

// 显示搜索结果（重写）
function displaySearchResults(results) {
    const resultsContainer = document.getElementById('searchResults');
    resultsContainer.innerHTML = '';
    
    if (results.length === 0) {
        resultsContainer.innerHTML = '<div class="user-item">未找到匹配的用户</div>';
        return;
    }
    
    results.forEach((user, index) => {
        const userItem = document.createElement('div');
        userItem.className = 'user-item';
        
        const platformIcon = user.platform === 'wechat' ? '💬' : '🎵';
        const scoreColor = user.finalScore > 0.7 ? '#28a745' : user.finalScore > 0.4 ? '#ffc107' : '#6c757d';
        
        userItem.innerHTML = `
            <div class="user-avatar">${user.avatar}</div>
            <div class="user-info">
                <div class="user-name">${user.name} ${platformIcon}</div>
                <div class="user-desc">${user.bio}</div>
                <div class="user-desc">📍 ${user.location} | 👥 ${user.followers} 粉丝 | 匹配度: <span style="color: ${scoreColor}">${Math.round(user.finalScore * 100)}%</span></div>
            </div>
            <button class="btn" style="padding: 5px 10px; font-size: 12px;" onclick="addSingleFriend(${index})">
                添加
            </button>
        `;
        resultsContainer.appendChild(userItem);
    });
}