

function Tabzy(selector, options){
    this.container = document.querySelector(selector);
    if (!this.container){
        console.error(`Tabzy: ${selector} does not exist`);
        return;
    }  
    this.tabs = Array.from(this.container.querySelectorAll('li a'));
    
    if (!this.tabs.length){
        console.error(`Tabzy: No tabs found inside the container`);
        return;
    }

    this.panels = this._getPanels();

    if (this.panels.length !== this.tabs.length) return;

    this.opt = Object.assign({
        activeClassName: 'tabzy--active',
        remember: false,
        onChange: null,
    }, options);

    this.paramKey = this._replaceRegrex(selector);
    
    this._originalHTML = this.container.innerHTML;

    this._init();
}

Tabzy.prototype._getPanels = function(){
    return this.tabs.map((tab) =>{
        const panel = document.querySelector(tab.getAttribute('href'));
        if (!panel){
            console.error(`Tabzy: No panel found for selector '${tab.getAttribute('href')}'`);
        }
        return panel;        
    }).filter(Boolean);
}

Tabzy.prototype._init = function(){
    const params = new URLSearchParams(location.search);
    const tabSelector = params.get(this.paramKey);

    const tabToActive = (this.opt.remember && tabSelector && this.tabs.find((tab) => this._replaceRegrex(tab.getAttribute('href')) === tabSelector)) || this.tabs[0];
    this.currentTab = tabToActive;
    this._activeTab(tabToActive, false, false);

    this.tabs.forEach((tab) =>{
        tab.onclick = (e) => this._handleTabClick(e, tab);
    })

};

Tabzy.prototype._replaceRegrex = function(param){
    return param.replace(/[^a-zA-Z0-9]/g,'');
}

Tabzy.prototype._handleTabClick = function(e, tab){
    e.preventDefault();

    this._tryActiveTab(tab);    
};

Tabzy.prototype._activeTab = function(tab, triggerOnChange = true, updateURL = this.opt.remember){
    this.tabs.forEach((tab) =>{
        tab.closest('li').classList.remove(this.opt.activeClassName);
    });
   
    tab.closest('li').classList.add(this.opt.activeClassName);
    
    this.panels.forEach((panel) => (panel.hidden = true));

    const panelActive = document.querySelector(tab.getAttribute('href'));
    panelActive.hidden = false;

    if (updateURL){
        const param = new URLSearchParams(location.search);
        const paramValue = this._replaceRegrex(tab.getAttribute('href'));
        param.set(this.paramKey, paramValue);
        history.replaceState(null, null, `?${param}`);
    }

    if (typeof this.opt.onChange === 'function' && triggerOnChange){
        this.opt.onChange({
            tab,
            panel: panelActive
        });
    }
}

Tabzy.prototype._tryActiveTab = function(tab){
    if (this.currentTab !== tab){
        this._activeTab(tab);
        this.currentTab = tab;
    }
}

Tabzy.prototype.switch = function(input){
    let tabToActive = null;

    if (typeof input === 'string'){
        tabToActive = this.tabs.find((tab) =>{
            return tab.getAttribute('href') === input;
        });
        if (!tabToActive){
            console.error(`Tabzy: No panel found with ID '${input}'`);
            return;
        }        
    }
    else if(this.tabs.includes(input)){
        tabToActive = input;
    }
    
    if (!tabToActive){
        console.error(`Tabzy: Invalid input '${input}'`);
        return;
    }

    this._tryActiveTab(tabToActive);
}

Tabzy.prototype.destroy = function(){
    this.container.innerHTML = this._originalHTML;
    this.panels.forEach((panel) => (panel.hidden = false));
    this.container = null;
    this.tabs = null;
    this.panels = null;
    this.currentTab = null;
};