// 养号助手系统
class NurturingSystem {
    constructor() {
        this.nurturingData = {
            isRunning: false,
            currentMode: 'gentle', // gentle, normal, aggressive
            settings: {
                autoLike: true,
                autoComment: true,
                autoShare: false,
                autoFollow: true,
                interactionFrequency: 'medium', // low, medium, high
                commentTemplates: [
                    '很棒的分享！👍',
                    '学到了，谢谢分享',
                    '说得很有道理',
                    '赞同你的观点',
                    '很有启发性'
                ],
                contentPlan: {
                    enabled: false,
                    frequency: 'daily', // daily, weekly
                    contentTypes: ['life', 'work', 'hobby']
                }
            },
            statistics: {
                totalInteractions: 0,
                likesGiven: 0,
                commentsPosted: 0,
                sharesCount: 0,
                followsCount: 0,
                contentPosted: 0,
                riskScore: 0
            },
            riskControl: {
                dailyLimits: {
                    likes: 50,
                    comments: 20,
                    shares: 10,
                    follows: 15
                },
                currentUsage: {
                    likes: 0,
                    comments: 0,
                    shares: 0,
                    follows: 0
                },
                safetyRules: [
                    '避免连续快速操作',
                    '模拟真实用户行为',
                    '定期休息间隔',
                    '随机化操作时间'
                ]
            }
        };
        
        this.loadNurturingData();
        this.initializeEventListeners();
    }

    // 加载养号数据
    loadNurturingData() {
        const savedData = localStorage.getItem('nurturingData');
        if (savedData) {
            this.nurturingData = { ...this.nurturingData, ...JSON.parse(savedData) };
        }
    }

    // 保存养号数据
    saveNurturingData() {
        localStorage.setItem('nurturingData', JSON.stringify(this.nurturingData));
    }

    // 开始养号
    startNurturing(mode = 'gentle') {
        if (this.nurturingData.isRunning) {
            console.log('养号系统已在运行中');
            return false;
        }

        this.nurturingData.isRunning = true;
        this.nurturingData.currentMode = mode;
        this.saveNurturingData();
        
        this.emitNurturingUpdate('started', {
            mode: mode,
            message: `养号系统已启动 - ${this.getModeDescription(mode)}`
        });
        
        // 开始执行养号任务
        this.executeNurturingTasks();
        
        return true;
    }

    // 暂停养号
    pauseNurturing() {
        if (!this.nurturingData.isRunning) {
            console.log('养号系统未在运行');
            return false;
        }

        this.nurturingData.isRunning = false;
        this.saveNurturingData();
        
        this.emitNurturingUpdate('paused', {
            message: '养号系统已暂停'
        });
        
        return true;
    }

    // 停止养号
    stopNurturing() {
        this.nurturingData.isRunning = false;
        this.resetDailyUsage();
        this.saveNurturingData();
        
        this.emitNurturingUpdate('stopped', {
            message: '养号系统已停止'
        });
        
        return true;
    }

    // 执行养号任务
    executeNurturingTasks() {
        if (!this.nurturingData.isRunning) return;
        
        const settings = this.nurturingData.settings;
        const riskControl = this.nurturingData.riskControl;
        
        // 检查每日限制
        if (this.checkDailyLimits()) {
            // 执行自动点赞
            if (settings.autoLike && this.canPerformAction('likes')) {
                this.performLike();
            }
            
            // 执行自动评论
            if (settings.autoComment && this.canPerformAction('comments')) {
                this.performComment();
            }
            
            // 执行自动分享
            if (settings.autoShare && this.canPerformAction('shares')) {
                this.performShare();
            }
            
            // 执行自动关注
            if (settings.autoFollow && this.canPerformAction('follows')) {
                this.performFollow();
            }
        }
        
        // 计算下次执行时间
        const nextInterval = this.calculateNextInterval();
        setTimeout(() => {
            this.executeNurturingTasks();
        }, nextInterval);
    }

    // 检查每日限制
    checkDailyLimits() {
        const usage = this.nurturingData.riskControl.currentUsage;
        const limits = this.nurturingData.riskControl.dailyLimits;
        
        return usage.likes < limits.likes ||
               usage.comments < limits.comments ||
               usage.shares < limits.shares ||
               usage.follows < limits.follows;
    }

    // 检查是否可以执行特定操作
    canPerformAction(actionType) {
        const usage = this.nurturingData.riskControl.currentUsage;
        const limits = this.nurturingData.riskControl.dailyLimits;
        
        return usage[actionType] < limits[actionType];
    }

    // 执行点赞
    performLike() {
        // 模拟点赞操作
        this.nurturingData.statistics.likesGiven++;
        this.nurturingData.statistics.totalInteractions++;
        this.nurturingData.riskControl.currentUsage.likes++;
        
        this.emitNurturingUpdate('action', {
            type: 'like',
            message: '执行点赞操作'
        });
        
        this.saveNurturingData();
    }

    // 执行评论
    performComment() {
        const templates = this.nurturingData.settings.commentTemplates;
        const randomComment = templates[Math.floor(Math.random() * templates.length)];
        
        // 模拟评论操作
        this.nurturingData.statistics.commentsPosted++;
        this.nurturingData.statistics.totalInteractions++;
        this.nurturingData.riskControl.currentUsage.comments++;
        
        this.emitNurturingUpdate('action', {
            type: 'comment',
            message: `发表评论: ${randomComment}`
        });
        
        this.saveNurturingData();
    }

    // 执行分享
    performShare() {
        // 模拟分享操作
        this.nurturingData.statistics.sharesCount++;
        this.nurturingData.statistics.totalInteractions++;
        this.nurturingData.riskControl.currentUsage.shares++;
        
        this.emitNurturingUpdate('action', {
            type: 'share',
            message: '执行分享操作'
        });
        
        this.saveNurturingData();
    }

    // 执行关注
    performFollow() {
        // 模拟关注操作
        this.nurturingData.statistics.followsCount++;
        this.nurturingData.statistics.totalInteractions++;
        this.nurturingData.riskControl.currentUsage.follows++;
        
        this.emitNurturingUpdate('action', {
            type: 'follow',
            message: '执行关注操作'
        });
        
        this.saveNurturingData();
    }

    // 计算下次执行间隔
    calculateNextInterval() {
        const frequency = this.nurturingData.settings.interactionFrequency;
        const mode = this.nurturingData.currentMode;
        
        let baseInterval = 60000; // 1分钟基础间隔
        
        // 根据频率调整
        switch (frequency) {
            case 'low':
                baseInterval *= 3; // 3分钟
                break;
            case 'medium':
                baseInterval *= 2; // 2分钟
                break;
            case 'high':
                baseInterval *= 1; // 1分钟
                break;
        }
        
        // 根据模式调整
        switch (mode) {
            case 'gentle':
                baseInterval *= 1.5;
                break;
            case 'normal':
                baseInterval *= 1;
                break;
            case 'aggressive':
                baseInterval *= 0.7;
                break;
        }
        
        // 添加随机性
        const randomFactor = 0.5 + Math.random(); // 0.5-1.5倍
        return Math.floor(baseInterval * randomFactor);
    }

    // 重置每日使用量
    resetDailyUsage() {
        this.nurturingData.riskControl.currentUsage = {
            likes: 0,
            comments: 0,
            shares: 0,
            follows: 0
        };
        this.saveNurturingData();
    }

    // 获取模式描述
    getModeDescription(mode) {
        const descriptions = {
            gentle: '温和模式 - 低频率互动',
            normal: '正常模式 - 中等频率互动',
            aggressive: '积极模式 - 高频率互动'
        };
        return descriptions[mode] || '未知模式';
    }

    // 更新设置
    updateSettings(newSettings) {
        this.nurturingData.settings = { ...this.nurturingData.settings, ...newSettings };
        this.saveNurturingData();
        
        this.emitNurturingUpdate('settingsUpdated', {
            message: '养号设置已更新'
        });
    }

    // 添加评论模板
    addCommentTemplate(template) {
        if (!this.nurturingData.settings.commentTemplates.includes(template)) {
            this.nurturingData.settings.commentTemplates.push(template);
            this.saveNurturingData();
        }
    }

    // 删除评论模板
    removeCommentTemplate(template) {
        const index = this.nurturingData.settings.commentTemplates.indexOf(template);
        if (index > -1) {
            this.nurturingData.settings.commentTemplates.splice(index, 1);
            this.saveNurturingData();
        }
    }

    // 获取养号数据
    getNurturingData() {
        return {
            ...this.nurturingData,
            dailyStats: {
                totalInteractions: this.nurturingData.statistics.totalInteractions,
                likes: this.nurturingData.statistics.likesGiven,
                comments: this.nurturingData.statistics.commentsPosted,
                shares: this.nurturingData.statistics.sharesCount,
                follows: this.nurturingData.statistics.followsCount
            },
            dailyLimits: this.nurturingData.riskControl.dailyLimits
        };
    }

    // 获取统计数据
    getStatistics() {
        return this.nurturingData.statistics;
    }

    // 获取风险评分
    getRiskScore() {
        const usage = this.nurturingData.riskControl.currentUsage;
        const limits = this.nurturingData.riskControl.dailyLimits;
        
        let riskScore = 0;
        
        // 计算使用率风险
        Object.keys(usage).forEach(key => {
            const usageRate = usage[key] / limits[key];
            if (usageRate > 0.8) riskScore += 30;
            else if (usageRate > 0.6) riskScore += 20;
            else if (usageRate > 0.4) riskScore += 10;
        });
        
        // 根据模式调整风险
        switch (this.nurturingData.currentMode) {
            case 'aggressive':
                riskScore += 20;
                break;
            case 'normal':
                riskScore += 10;
                break;
            case 'gentle':
                riskScore += 0;
                break;
        }
        
        this.nurturingData.statistics.riskScore = Math.min(riskScore, 100);
        return this.nurturingData.statistics.riskScore;
    }
    
    // 计算风险评分（前端调用的方法名）
    calculateRiskScore() {
        return this.getRiskScore();
    }
    
    // 获取安全建议（前端调用的方法名）
    getSafetyRecommendations() {
        return this.generateSafetyRecommendations();
    }

    // 生成安全建议
    generateSafetyRecommendations() {
        const recommendations = [];
        const riskScore = this.getRiskScore();
        const usage = this.nurturingData.riskControl.currentUsage;
        const limits = this.nurturingData.riskControl.dailyLimits;
        
        if (riskScore > 70) {
            recommendations.push('风险较高，建议降低操作频率');
            recommendations.push('考虑切换到温和模式');
        }
        
        Object.keys(usage).forEach(key => {
            const usageRate = usage[key] / limits[key];
            if (usageRate > 0.8) {
                recommendations.push(`${key}操作接近每日限制，请注意控制`);
            }
        });
        
        if (recommendations.length === 0) {
            recommendations.push('当前操作安全，可以继续');
        }
        
        return recommendations;
    }

    // 初始化事件监听
    initializeEventListeners() {
        // 每日重置定时器
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        
        const msUntilMidnight = tomorrow.getTime() - now.getTime();
        
        setTimeout(() => {
            this.resetDailyUsage();
            // 设置每日重置
            setInterval(() => {
                this.resetDailyUsage();
            }, 24 * 60 * 60 * 1000);
        }, msUntilMidnight);
    }

    // 发送养号更新事件
    emitNurturingUpdate(type, data) {
        const event = new CustomEvent('nurturingUpdated', {
            detail: {
                type: type,
                data: data,
                timestamp: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            }),
                nurturingData: this.nurturingData
            }
        });
        document.dispatchEvent(event);
    }

    // 导出数据
    exportData(format = 'json') {
        const data = {
            statistics: this.nurturingData.statistics,
            settings: this.nurturingData.settings,
            riskControl: this.nurturingData.riskControl,
            exportTime: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            })
        };
        
        if (format === 'csv') {
            return this.convertToCSV(data);
        }
        
        return JSON.stringify(data, null, 2);
    }

    // 转换为CSV格式
    convertToCSV(data) {
        const stats = data.statistics;
        const csv = [
            'Metric,Value',
            `Total Interactions,${stats.totalInteractions}`,
            `Likes Given,${stats.likesGiven}`,
            `Comments Posted,${stats.commentsPosted}`,
            `Shares Count,${stats.sharesCount}`,
            `Follows Count,${stats.followsCount}`,
            `Content Posted,${stats.contentPosted}`,
            `Risk Score,${stats.riskScore}`,
            `Export Time,${data.exportTime}`
        ];
        
        return csv.join('\n');
    }
}

// 创建全局实例
window.nurturingSystem = new NurturingSystem();

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NurturingSystem;
}