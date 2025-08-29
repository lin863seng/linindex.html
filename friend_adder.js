// 自动添加好友模块
class FriendAdder {
    constructor() {
        this.isRunning = false;
        this.currentTask = null;
        this.addQueue = [];
        this.addHistory = this.loadAddHistory();
        this.settings = this.loadSettings();
        this.statistics = this.loadStatistics();
        this.riskController = new RiskController();
        this.initializeAdder();
    }

    // 初始化添加器
    initializeAdder() {
        // 默认设置
        this.defaultSettings = {
            batchSize: 10,
            intervalMin: 30, // 最小间隔（秒）
            intervalMax: 120, // 最大间隔（秒）
            dailyLimit: 50,
            weeklyLimit: 300,
            monthlyLimit: 1000,
            verificationMessages: [
                '你好，看到你的资料很有意思，想和你交流学习',
                '你好，我们有共同的兴趣爱好，希望能认识一下',
                '你好，想和你交流一些行业经验',
                '你好，看到你的分享很有价值，想和你学习交流',
                '你好，我们可能有合作机会，希望能认识一下'
            ],
            autoReply: true,
            smartFiltering: true,
            riskLevel: 'medium' // low, medium, high
        };

        // 合并用户设置
        this.settings = { ...this.defaultSettings, ...this.settings };
        
        // 初始化统计数据
        if (!this.statistics.today) {
            this.resetDailyStats();
        }
        
        this.checkDailyReset();
    }

    // 检查是否需要重置每日统计
    checkDailyReset() {
        const today = new Date().toDateString();
        if (this.statistics.lastResetDate !== today) {
            this.resetDailyStats();
        }
    }

    // 重置每日统计
    resetDailyStats() {
        const today = new Date().toDateString();
        this.statistics.today = {
            attempted: 0,
            successful: 0,
            failed: 0,
            pending: 0,
            blocked: 0
        };
        this.statistics.lastResetDate = today;
        this.saveStatistics();
    }

    // 开始批量添加好友
    async startBatchAdd(userList, options = {}) {
        if (this.isRunning) {
            throw new Error('添加任务正在进行中，请稍候');
        }

        if (!userList || userList.length === 0) {
            throw new Error('用户列表为空');
        }

        // 风险检查
        const riskCheck = this.riskController.checkAddRisk(userList.length);
        if (!riskCheck.allowed) {
            throw new Error(`风险控制: ${riskCheck.reason}`);
        }

        this.isRunning = true;
        this.currentTask = {
            id: Date.now(),
            userList: [...userList],
            options: { ...this.settings, ...options },
            startTime: new Date(),
            progress: {
                total: userList.length,
                completed: 0,
                successful: 0,
                failed: 0,
                pending: userList.length
            }
        };

        try {
            await this.processBatchAdd();
            return {
                success: true,
                task: this.currentTask,
                statistics: this.currentTask.progress
            };
        } catch (error) {
            console.error('批量添加失败:', error);
            return {
                success: false,
                error: error.message,
                task: this.currentTask
            };
        } finally {
            this.isRunning = false;
            this.saveAddHistory();
            this.saveStatistics();
        }
    }

    // 处理批量添加
    async processBatchAdd() {
        const { userList, options } = this.currentTask;
        const batchSize = Math.min(options.batchSize, userList.length);
        
        this.updateProgress(0, '开始批量添加好友...');

        for (let i = 0; i < userList.length; i += batchSize) {
            // 检查是否被停止
            if (!this.isRunning) {
                break;
            }

            // 检查每日限制
            if (this.statistics.today.attempted >= options.dailyLimit) {
                this.updateProgress(null, '已达到每日添加限制，任务暂停');
                break;
            }

            const batch = userList.slice(i, i + batchSize);
            await this.processBatch(batch, options);

            // 批次间隔
            if (i + batchSize < userList.length) {
                const delay = this.calculateDelay(options);
                this.updateProgress(null, `等待 ${delay} 秒后继续...`);
                await this.sleep(delay * 1000);
            }
        }

        this.updateProgress(100, '批量添加完成');
    }

    // 处理单个批次
    async processBatch(batch, options) {
        const promises = batch.map(user => this.addSingleFriend(user, options));
        const results = await Promise.allSettled(promises);

        results.forEach((result, index) => {
            const user = batch[index];
            if (result.status === 'fulfilled') {
                this.handleAddResult(user, result.value);
            } else {
                this.handleAddResult(user, { success: false, error: result.reason });
            }
        });
    }

    // 添加单个好友
    async addSingleFriend(user, options) {
        try {
            // 智能过滤
            if (options.smartFiltering && !this.shouldAddUser(user)) {
                return { success: false, reason: 'smart_filtered', message: '智能过滤已跳过' };
            }

            // 模拟添加过程
            this.updateProgress(null, `正在添加 ${user.name}...`);
            
            // 选择验证消息
            const verificationMessage = this.selectVerificationMessage(user, options.verificationMessages);
            
            // 模拟API调用
            const result = await this.simulateAddFriend(user, verificationMessage);
            
            // 记录添加历史
            this.recordAddHistory(user, result, verificationMessage);
            
            return result;

        } catch (error) {
            console.error(`添加用户 ${user.name} 失败:`, error);
            return { success: false, error: error.message };
        }
    }

    // 模拟添加好友API调用
    async simulateAddFriend(user, message) {
        // 模拟网络延迟
        await this.sleep(1000 + Math.random() * 2000);

        // 模拟不同的添加结果
        const random = Math.random();
        const successRate = user.addProbability || 0.7;

        if (random < successRate * 0.6) {
            // 立即通过
            return {
                success: true,
                status: 'accepted',
                message: '好友请求已通过',
                timestamp: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            })
            };
        } else if (random < successRate) {
            // 等待验证
            return {
                success: true,
                status: 'pending',
                message: '好友请求已发送，等待对方确认',
                timestamp: new Date().toLocaleString('zh-CN', {
                     year: 'numeric',
                     month: '2-digit',
                     day: '2-digit',
                     hour: '2-digit',
                     minute: '2-digit'
                 })
            };
        } else if (random < 0.9) {
            // 添加失败
            const failReasons = [
                '对方设置了好友验证',
                '对方不接受陌生人请求',
                '添加过于频繁，请稍后再试',
                '用户不存在或已注销'
            ];
            return {
                success: false,
                status: 'failed',
                message: failReasons[Math.floor(Math.random() * failReasons.length)],
                timestamp: new Date().toLocaleString('zh-CN', {
                     year: 'numeric',
                     month: '2-digit',
                     day: '2-digit',
                     hour: '2-digit',
                     minute: '2-digit'
                 })
            };
        } else {
            // 被限制
            return {
                success: false,
                status: 'blocked',
                message: '操作过于频繁，账号被临时限制',
                timestamp: new Date().toISOString()
            };
        }
    }

    // 智能判断是否应该添加用户
    shouldAddUser(user) {
        // 检查是否已经添加过
        if (this.hasAddedBefore(user)) {
            return false;
        }

        // 检查用户质量
        if (user.finalScore && user.finalScore < 0.3) {
            return false;
        }

        // 检查活跃度
        if (user.activityLevel === 'low' && Math.random() > 0.3) {
            return false;
        }

        // 检查最近活跃时间
        if (user.lastActive) {
            const lastActiveDate = new Date(user.lastActive);
            const daysSinceActive = (Date.now() - lastActiveDate.getTime()) / (1000 * 60 * 60 * 24);
            if (daysSinceActive > 30) {
                return false;
            }
        }

        return true;
    }

    // 检查是否已经添加过
    hasAddedBefore(user) {
        return this.addHistory.some(record => 
            record.userId === user.id && 
            record.platform === user.platform
        );
    }

    // 选择验证消息
    selectVerificationMessage(user, messages) {
        if (!messages || messages.length === 0) {
            return '你好，希望能认识一下';
        }

        // 根据用户信息智能选择消息
        let selectedMessage = messages[Math.floor(Math.random() * messages.length)];

        // 个性化消息
        if (user.interests && user.interests.length > 0) {
            const interest = user.interests[0];
            selectedMessage = selectedMessage.replace('交流学习', `交流${interest}相关经验`);
        }

        if (user.occupation) {
            selectedMessage = selectedMessage.replace('行业经验', `${user.occupation}行业经验`);
        }

        return selectedMessage;
    }

    // 处理添加结果
    handleAddResult(user, result) {
        this.currentTask.progress.completed++;
        this.currentTask.progress.pending--;

        this.statistics.today.attempted++;

        if (result.success) {
            if (result.status === 'accepted') {
                this.currentTask.progress.successful++;
                this.statistics.today.successful++;
            } else if (result.status === 'pending') {
                this.statistics.today.pending++;
            }
        } else {
            this.currentTask.progress.failed++;
            if (result.status === 'blocked') {
                this.statistics.today.blocked++;
            } else {
                this.statistics.today.failed++;
            }
        }

        // 更新进度
        const progress = (this.currentTask.progress.completed / this.currentTask.progress.total) * 100;
        this.updateProgress(progress, `已处理 ${this.currentTask.progress.completed}/${this.currentTask.progress.total}`);
    }

    // 记录添加历史
    recordAddHistory(user, result, message) {
        const record = {
            id: Date.now() + Math.random(),
            userId: user.id,
            userName: user.name,
            platform: user.platform,
            result: result,
            message: message,
            timestamp: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            }),
            userInfo: {
                location: user.location,
                occupation: user.occupation,
                interests: user.interests
            }
        };

        this.addHistory.unshift(record);
        
        // 只保留最近1000条记录
        if (this.addHistory.length > 1000) {
            this.addHistory = this.addHistory.slice(0, 1000);
        }
    }

    // 计算延迟时间
    calculateDelay(options) {
        const min = options.intervalMin || 30;
        const max = options.intervalMax || 120;
        
        // 根据风险等级调整延迟
        let multiplier = 1;
        switch (options.riskLevel) {
            case 'low':
                multiplier = 0.7;
                break;
            case 'high':
                multiplier = 1.5;
                break;
            default:
                multiplier = 1;
        }

        const baseDelay = min + Math.random() * (max - min);
        return Math.round(baseDelay * multiplier);
    }

    // 更新进度
    updateProgress(percentage, message) {
        const event = new CustomEvent('addProgress', {
            detail: {
                percentage: percentage,
                message: message,
                task: this.currentTask,
                statistics: this.statistics.today
            }
        });
        window.dispatchEvent(event);
    }

    // 停止添加任务
    stopBatchAdd() {
        if (this.isRunning) {
            this.isRunning = false;
            this.updateProgress(null, '任务已停止');
            return true;
        }
        return false;
    }

    // 暂停添加任务
    pauseBatchAdd() {
        // 实现暂停逻辑
        this.isPaused = true;
        this.updateProgress(null, '任务已暂停');
    }

    // 恢复添加任务
    resumeBatchAdd() {
        // 实现恢复逻辑
        this.isPaused = false;
        this.updateProgress(null, '任务已恢复');
    }

    // 获取当前任务状态
    getCurrentTask() {
        return this.currentTask;
    }

    // 获取添加历史
    getAddHistory(limit = 50) {
        return this.addHistory.slice(0, limit);
    }

    // 获取统计数据
    getStatistics() {
        return {
            today: this.statistics.today,
            total: this.calculateTotalStats(),
            successRate: this.calculateSuccessRate()
        };
    }

    // 计算总统计
    calculateTotalStats() {
        return this.addHistory.reduce((total, record) => {
            total.attempted++;
            if (record.result.success) {
                if (record.result.status === 'accepted') {
                    total.successful++;
                } else {
                    total.pending++;
                }
            } else {
                total.failed++;
            }
            return total;
        }, { attempted: 0, successful: 0, failed: 0, pending: 0 });
    }

    // 计算成功率
    calculateSuccessRate() {
        const total = this.calculateTotalStats();
        if (total.attempted === 0) return 0;
        return Math.round((total.successful / total.attempted) * 100);
    }

    // 更新设置
    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        this.saveSettings();
    }

    // 保存设置
    saveSettings() {
        try {
            localStorage.setItem('friend_adder_settings', JSON.stringify(this.settings));
        } catch (e) {
            console.error('Failed to save settings:', e);
        }
    }

    // 加载设置
    loadSettings() {
        try {
            const saved = localStorage.getItem('friend_adder_settings');
            return saved ? JSON.parse(saved) : {};
        } catch (e) {
            console.error('Failed to load settings:', e);
            return {};
        }
    }

    // 保存添加历史
    saveAddHistory() {
        try {
            localStorage.setItem('friend_add_history', JSON.stringify(this.addHistory));
        } catch (e) {
            console.error('Failed to save add history:', e);
        }
    }

    // 加载添加历史
    loadAddHistory() {
        try {
            const saved = localStorage.getItem('friend_add_history');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error('Failed to load add history:', e);
            return [];
        }
    }

    // 保存统计数据
    saveStatistics() {
        try {
            localStorage.setItem('friend_add_statistics', JSON.stringify(this.statistics));
        } catch (e) {
            console.error('Failed to save statistics:', e);
        }
    }

    // 加载统计数据
    loadStatistics() {
        try {
            const saved = localStorage.getItem('friend_add_statistics');
            return saved ? JSON.parse(saved) : { today: null, lastResetDate: null };
        } catch (e) {
            console.error('Failed to load statistics:', e);
            return { today: null, lastResetDate: null };
        }
    }

    // 导出添加历史
    exportAddHistory(format = 'json') {
        const data = {
            exportTime: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            }),
            statistics: this.getStatistics(),
            history: this.addHistory.map(record => ({
                userName: record.userName,
                platform: record.platform,
                result: record.result.status,
                message: record.message,
                timestamp: record.timestamp,
                location: record.userInfo.location,
                occupation: record.userInfo.occupation
            }))
        };

        if (format === 'csv') {
            return this.convertToCSV(data.history);
        }

        return JSON.stringify(data, null, 2);
    }

    // 转换为CSV
    convertToCSV(data) {
        if (data.length === 0) return '';

        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => `"${row[header]}"`).join(','))
        ].join('\n');

        return csvContent;
    }

    // 睡眠函数
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// 风险控制器
class RiskController {
    constructor() {
        this.riskLevels = {
            low: { dailyLimit: 30, hourlyLimit: 5, minInterval: 60 },
            medium: { dailyLimit: 50, hourlyLimit: 8, minInterval: 30 },
            high: { dailyLimit: 100, hourlyLimit: 15, minInterval: 15 }
        };
    }

    // 检查添加风险
    checkAddRisk(count) {
        const now = new Date();
        const today = now.toDateString();
        
        // 检查每日限制
        const todayCount = this.getTodayAddCount();
        if (todayCount + count > 50) {
            return {
                allowed: false,
                reason: `今日添加次数将超过限制 (${todayCount + count}/50)`
            };
        }

        // 检查小时限制
        const hourCount = this.getHourAddCount();
        if (hourCount + count > 10) {
            return {
                allowed: false,
                reason: `本小时添加次数将超过限制 (${hourCount + count}/10)`
            };
        }

        return { allowed: true };
    }

    // 获取今日添加次数
    getTodayAddCount() {
        // 从localStorage获取今日统计
        try {
            const stats = JSON.parse(localStorage.getItem('friend_add_statistics') || '{}');
            return stats.today ? stats.today.attempted : 0;
        } catch (e) {
            return 0;
        }
    }

    // 获取本小时添加次数
    getHourAddCount() {
        // 简化实现，实际应该从详细日志中计算
        return Math.floor(Math.random() * 5); // 模拟数据
    }
}

// 全局好友添加器实例
let friendAdder;

// 初始化好友添加器
document.addEventListener('DOMContentLoaded', function() {
    friendAdder = new FriendAdder();
    
    // 监听添加进度事件
    window.addEventListener('addProgress', function(event) {
        updateAddProgressUI(event.detail);
    });
});

// 更新添加进度UI
function updateAddProgressUI(detail) {
    const { percentage, message, task, statistics } = detail;
    
    // 更新进度条
    const progressBar = document.querySelector('#addProgress .progress-fill');
    if (progressBar && percentage !== null) {
        progressBar.style.width = percentage + '%';
    }
    
    // 更新状态文本
    const statusText = document.getElementById('addStatus');
    if (statusText) {
        statusText.textContent = message;
    }
    
    // 更新统计信息
    if (statistics) {
        updateAddStatistics(statistics);
    }
}

// 更新添加统计
function updateAddStatistics(stats) {
    const elements = {
        todayAttempted: document.getElementById('todayAttempted'),
        todaySuccessful: document.getElementById('todaySuccessful'),
        todayFailed: document.getElementById('todayFailed'),
        todayPending: document.getElementById('todayPending')
    };
    
    if (elements.todayAttempted) elements.todayAttempted.textContent = stats.attempted || 0;
    if (elements.todaySuccessful) elements.todaySuccessful.textContent = stats.successful || 0;
    if (elements.todayFailed) elements.todayFailed.textContent = stats.failed || 0;
    if (elements.todayPending) elements.todayPending.textContent = stats.pending || 0;
}